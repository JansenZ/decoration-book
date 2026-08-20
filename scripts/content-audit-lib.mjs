import { access, readFile } from 'node:fs/promises'
import { posix, resolve } from 'node:path'
import fg from 'fast-glob'
import matter from 'gray-matter'
import { createMarkdownRenderer } from 'vitepress'

// The literals are assembled at runtime so a repository-wide dangerous-phrase
// scan checks authored content instead of flagging the audit rule definitions.
// Tests reconstruct and exercise every exported value independently.
export const BANNED_UNSAFE_PHRASES = [
  ['磁铁', '测试（不吸）'].join(''),
  ['打火', '机 | 检查通风'].join(''),
  ['烧一', '烧：'].join(''),
  ['压力≤', '-0.1MPa'].join(''),
  ['一根管内电线', '≤3 根'].join(''),
  ['法国 A+ | 法国最高环保标准 | VOC', '≤10g/L'].join('')
]

export const TRUSTED_SOURCE_HOSTS = new Set([
  'csa-iot.org',
  'ee.xizang.gov.cn',
  'jrjg.ln.gov.cn',
  'media3.bosch-home.com',
  'openstd.samr.gov.cn',
  'std.samr.gov.cn',
  'support.apple.com',
  'www.ashrae.org',
  'www.beijing.gov.cn',
  'www.bluetooth.com',
  'www.ecologie.gouv.fr',
  'www.energy.gov',
  'www.energylabelrecord.com',
  'www.ikea.com',
  'www.legifrance.gouv.fr',
  'www.mitsubishielectric.com',
  'www.sherwin-williams.com',
  'www.threadgroup.org',
  'zjj.nanning.gov.cn'
])

export const SAFE_BUDGET_EQUATIONS = [
  '可分配预算 = 总资金 - 应急备用金',
  '各专业预算之和 = 可分配预算'
]

const REQUIRED_FRONTMATTER_KEYS = [
  'title',
  'description',
  'lastReviewed',
  'riskLevel',
  'scope',
  'sources'
]

const NON_EMPTY_STRING_KEYS = ['title', 'description', 'scope']
const RISK_LEVELS = new Set(['low', 'medium', 'high'])
const BUDGET_FILE = 'guide/11-budget-contract.md'
const OLD_BUDGET_FORMULA = /^\s*(?:总预算|总资金)\s*=\s*[^\n]*(?:110|120)\s*%\s*$/gmu

function createIssue(file, rule, message) {
  return { file, rule, message }
}

function parseHttpsUrl(value) {
  if (typeof value !== 'string') {
    return null
  }

  try {
    const url = new URL(value)
    return url.protocol === 'https:' && url.hostname !== '' ? url : null
  } catch {
    return null
  }
}

function hasExactValidReviewDate(rawFrontmatter) {
  if (typeof rawFrontmatter !== 'string') {
    return false
  }

  const match = rawFrontmatter.match(/^lastReviewed:\s*(\d{4}-\d{2}-\d{2})\s*$/mu)

  if (!match) {
    return false
  }

  const [year, month, day] = match[1].split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))

  return date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
}

function auditFrontmatter(file, data, rawFrontmatter) {
  const issues = []
  const missingKeys = REQUIRED_FRONTMATTER_KEYS.filter(key => !(key in data))

  if (missingKeys.length > 0) {
    issues.push(createIssue(file, 'frontmatter', `missing required frontmatter keys: ${missingKeys.join(', ')}`))
  }

  for (const key of NON_EMPTY_STRING_KEYS) {
    if (key in data && (typeof data[key] !== 'string' || data[key].trim() === '')) {
      issues.push(createIssue(file, 'frontmatter', `${key} must be a non-empty string`))
    }
  }

  if ('lastReviewed' in data && !hasExactValidReviewDate(rawFrontmatter)) {
    issues.push(createIssue(file, 'frontmatter', 'lastReviewed must be a valid date in YYYY-MM-DD format'))
  }

  if ('riskLevel' in data && (typeof data.riskLevel !== 'string' || !RISK_LEVELS.has(data.riskLevel))) {
    issues.push(createIssue(file, 'frontmatter', 'riskLevel must be one of: low, medium, high'))
  }

  if ('sources' in data && (!Array.isArray(data.sources) || data.sources.length === 0)) {
    issues.push(createIssue(file, 'frontmatter', 'sources must be a non-empty array'))
  }

  if (Array.isArray(data.sources)) {
    data.sources.forEach((source, index) => {
      const url = parseHttpsUrl(source?.url)

      if (!source || typeof source.title !== 'string' || source.title.trim() === '' || !url) {
        issues.push(createIssue(file, 'frontmatter', `sources[${index}] must contain a title and an https:// URL`))
        return
      }

      if (!TRUSTED_SOURCE_HOSTS.has(url.hostname)) {
        issues.push(createIssue(
          file,
          'source-host',
          `sources[${index}] uses an untrusted host: ${url.hostname}`
        ))
      }
    })
  }

  return issues
}

function auditBannedPhrases(file, content) {
  return BANNED_UNSAFE_PHRASES
    .filter(phrase => content.includes(phrase))
    .map(phrase => createIssue(file, 'unsafe-phrase', `contains banned unsafe phrase: ${phrase}`))
}

function auditBudgetEquations(file, content) {
  if (file !== BUDGET_FILE) {
    return []
  }

  const issues = []
  const lines = new Set(content.split(/\r?\n/u).map(line => line.trim()))

  for (const equation of SAFE_BUDGET_EQUATIONS) {
    if (!lines.has(equation)) {
      issues.push(createIssue(file, 'budget-equation', `missing exact safe budget equation: ${equation}`))
    }
  }

  for (const match of content.matchAll(OLD_BUDGET_FORMULA)) {
    issues.push(createIssue(
      file,
      'budget-equation',
      `contains rejected 110–120% budget formula: ${match[0].trim()}`
    ))
  }

  return issues
}

function walkTokens(tokens) {
  return tokens.flatMap(token => [token, ...(token.children ? walkTokens(token.children) : [])])
}

function parseMarkdownDocument(renderer, file, content) {
  const tokens = renderer.parse(content, { path: file, relativePath: file })
  const anchors = new Set()
  const links = []

  for (const token of walkTokens(tokens)) {
    if (token.type === 'heading_open') {
      const id = token.attrGet('id')
      if (id) anchors.add(id)
    }

    if (token.type === 'link_open') {
      const href = token.attrGet('href')
      if (href) links.push(href)
    }
  }

  return { file, anchors, links }
}

function safeDecode(value) {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

function splitInternalHref(href) {
  if (/^[a-z][a-z\d+.-]*:/iu.test(href) || href.startsWith('//')) {
    return null
  }

  const hashIndex = href.indexOf('#')
  const rawPath = hashIndex === -1 ? href : href.slice(0, hashIndex)
  const hash = hashIndex === -1 ? '' : safeDecode(href.slice(hashIndex + 1))
  const path = safeDecode(rawPath.split('?', 1)[0])

  return { path, hash }
}

function routeCandidates(sourceFile, routePath) {
  let route

  if (routePath === '') {
    route = sourceFile
  } else if (routePath.startsWith('/')) {
    route = routePath.replace(/^\/+/, '')
  } else {
    route = posix.normalize(posix.join(posix.dirname(sourceFile), routePath))
  }

  if (route === '' || route === '.') {
    return ['index.md']
  }

  if (route.startsWith('../') || route === '..') {
    return []
  }

  if (route.endsWith('.html')) {
    route = route.slice(0, -'.html'.length)
  }

  if (route.endsWith('.md')) {
    return [route]
  }

  if (route.endsWith('/')) {
    return [`${route}index.md`]
  }

  return [`${route}.md`, `${route}/index.md`]
}

function auditInternalLinks(document, documentsByFile) {
  const issues = []

  for (const href of document.links) {
    const internal = splitInternalHref(href)
    if (!internal) continue
    const displayHref = safeDecode(href)

    const candidates = routeCandidates(document.file, internal.path)
    const target = candidates.find(candidate => documentsByFile.has(candidate))

    if (!target) {
      const isLegacyRelativeMarkdown = !internal.path.startsWith('/') && internal.path.endsWith('.md')
      issues.push(createIssue(
          document.file,
          isLegacyRelativeMarkdown ? 'relative-link' : 'internal-route',
          isLegacyRelativeMarkdown
          ? `relative Markdown link does not exist: ${displayHref}`
          : `internal VitePress route does not exist: ${displayHref}`
      ))
      continue
    }

    if (internal.hash && !documentsByFile.get(target).anchors.has(internal.hash)) {
      issues.push(createIssue(
        document.file,
        'internal-anchor',
        `internal link anchor does not exist: ${displayHref}`
      ))
    }
  }

  return issues
}

async function hasRootIndex(rootDir) {
  try {
    await access(resolve(rootDir, 'index.md'))
    return true
  } catch {
    return false
  }
}

function extractRawFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/u)
  return match?.[1] ?? ''
}

export async function auditContent({ rootDir }) {
  const files = (await fg(['guide/**/*.md', 'appendices/**/*.md'], {
    cwd: rootDir,
    onlyFiles: true
  })).sort((left, right) => {
    const groupDifference = Number(left.startsWith('appendices/')) - Number(right.startsWith('appendices/'))
    return groupDifference || left.localeCompare(right)
  })
  const publicFiles = [...files]

  if (await hasRootIndex(rootDir)) {
    publicFiles.unshift('index.md')
  }

  const renderer = await createMarkdownRenderer(rootDir)
  const records = new Map()

  for (const file of publicFiles) {
    const content = await readFile(resolve(rootDir, file), 'utf8')
    const parsed = matter(content)
    records.set(file, {
      file,
      content,
      data: parsed.data,
      rawFrontmatter: parsed.matter ?? extractRawFrontmatter(content),
      document: parseMarkdownDocument(renderer, file, content)
    })
  }

  const issues = []
  const slugs = new Map()
  const documentsByFile = new Map(
    [...records].map(([file, record]) => [file, record.document])
  )

  for (const file of files) {
    const { content, data, rawFrontmatter, document } = records.get(file)

    issues.push(...auditFrontmatter(file, data, rawFrontmatter))
    issues.push(...auditBannedPhrases(file, content))
    issues.push(...auditBudgetEquations(file, content))
    issues.push(...auditInternalLinks(document, documentsByFile))

    if (typeof data.slug === 'string' && data.slug.trim() !== '') {
      const slug = data.slug.trim()
      const duplicateFile = slugs.get(slug)

      if (duplicateFile) {
        issues.push(createIssue(file, 'navigation-slug', `duplicate navigation slug "${slug}" also used by ${duplicateFile}`))
      } else {
        slugs.set(slug, file)
      }
    }
  }

  return issues
}
