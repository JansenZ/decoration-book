import { access, readFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import fg from 'fast-glob'
import matter from 'gray-matter'

export const BANNED_UNSAFE_PHRASES = [
  ['磁铁', '测试（不吸）'].join(''),
  ['打火', '机 | 检查通风'].join(''),
  ['烧一', '烧：'].join(''),
  ['压力≤', '-0.1MPa'].join(''),
  ['一根管内电线', '≤3 根'].join(''),
  ['法国 A+ | 法国最高环保标准 | VOC', '≤10g/L'].join('')
]

const REQUIRED_FRONTMATTER_KEYS = [
  'title',
  'description',
  'lastReviewed',
  'riskLevel',
  'scope',
  'sources'
]

const RISK_LEVELS = new Set(['low', 'medium', 'high'])
const LOCAL_MARKDOWN_LINK = /\[[^\]]*\]\((?![a-z]+:\/\/|\/|#)([^)\s]+\.md(?:#[^)\s]*)?)(?:\s+(?:"[^"]*"|'[^']*'|\([^)]*\)))?\)/gi

function createIssue(file, rule, message) {
  return { file, rule, message }
}

function isHttpsUrlWithHost(value) {
  if (typeof value !== 'string') {
    return false
  }

  try {
    const url = new URL(value)
    return url.protocol === 'https:' && url.host !== ''
  } catch {
    return false
  }
}

function auditFrontmatter(file, data) {
  const issues = []
  const missingKeys = REQUIRED_FRONTMATTER_KEYS.filter(key => !(key in data))

  if (missingKeys.length > 0) {
    issues.push(createIssue(file, 'frontmatter', `missing required frontmatter keys: ${missingKeys.join(', ')}`))
  }

  if ('riskLevel' in data && !RISK_LEVELS.has(data.riskLevel)) {
    issues.push(createIssue(file, 'frontmatter', 'riskLevel must be one of: low, medium, high'))
  }

  if ('sources' in data && (!Array.isArray(data.sources) || data.sources.length === 0)) {
    issues.push(createIssue(file, 'frontmatter', 'sources must be a non-empty array'))
  }

  if (Array.isArray(data.sources)) {
    data.sources.forEach((source, index) => {
      if (!source || typeof source.title !== 'string' || source.title.trim() === '' || !isHttpsUrlWithHost(source.url)) {
        issues.push(createIssue(file, 'frontmatter', `sources[${index}] must contain a title and an https:// URL`))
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

async function auditRelativeLinks(rootDir, file, content) {
  const issues = []
  const links = [...content.matchAll(LOCAL_MARKDOWN_LINK)].map(match => match[1])

  for (const link of links) {
    const target = link.split('#', 1)[0]
    const targetPath = resolve(rootDir, dirname(file), target)

    try {
      await access(targetPath)
    } catch {
      issues.push(createIssue(file, 'relative-link', `relative Markdown link does not exist: ${link}`))
    }
  }

  return issues
}

export async function auditContent({ rootDir }) {
  const files = await fg(['guide/**/*.md', 'appendices/**/*.md'], {
    cwd: rootDir,
    onlyFiles: true
  })
  const issues = []
  const slugs = new Map()

  for (const file of files) {
    const content = await readFile(resolve(rootDir, file), 'utf8')
    const { data } = matter(content)

    issues.push(...auditFrontmatter(file, data))
    issues.push(...auditBannedPhrases(file, content))
    issues.push(...await auditRelativeLinks(rootDir, file, content))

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
