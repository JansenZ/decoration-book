import { execFile } from 'node:child_process'
import { access, readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { promisify } from 'node:util'
import fg from 'fast-glob'
import matter from 'gray-matter'
import { beforeAll, describe, expect, it } from 'vitest'
import siteConfig from '../.vitepress/config.mts'

const execFileAsync = promisify(execFile)
const root = process.cwd()
const dist = resolve(root, '.vitepress/dist')
const siteHref = route => `${siteConfig.base}${route.replace(/^\/+/, '')}`

async function runBuildWithCurrentNode() {
  if (process.env.npm_execpath) {
    await execFileAsync(process.execPath, [process.env.npm_execpath, 'run', 'build'], {
      cwd: root
    })
    return
  }

  const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm'
  await execFileAsync(npmCommand, ['run', 'build'], { cwd: root })
}

async function readDistText() {
  const files = await fg(['**/*.html', '**/*.js', '**/*.json'], { cwd: dist, onlyFiles: true })
  return (await Promise.all(files.map(file => readFile(resolve(dist, file), 'utf8')))).join('\n')
}

describe('production site build', () => {
  beforeAll(async () => {
    await runBuildWithCurrentNode()
  }, 30_000)

  it('publishes the home, guide, and appendix routes but no repository-only Markdown', async () => {
    await Promise.all([
      access(resolve(dist, 'index.html')),
      access(resolve(dist, 'guide/index.html')),
      access(resolve(dist, 'guide/12-acceptance-move-in.html')),
      access(resolve(dist, 'appendices/index.html')),
      access(resolve(dist, 'appendices/standards.html'))
    ])

    const files = await fg('**/*', { cwd: dist, onlyFiles: true })
    const allText = await readDistText()

    expect(files).not.toContain('README.html')
    expect(files).not.toContain('CONTRIBUTING.html')
    expect(files).not.toContain('MIGRATION.html')
    expect(files.some(file => file.startsWith('docs/'))).toBe(false)
    expect(files.some(file => file.includes('docs_superpowers'))).toBe(false)
    expect(allText).not.toContain('装修宝典 V2 设计说明')
    expect(allText).not.toContain('P0/P1 disposition ledger')
  })

  it('keeps internal documents out of local search while indexing public content', async () => {
    const searchFiles = await fg('assets/chunks/@localSearchIndex*.js', { cwd: dist, onlyFiles: true })

    expect(searchFiles).toHaveLength(1)

    const searchIndex = await readFile(resolve(dist, searchFiles[0]), 'utf8')

    expect(searchIndex).toContain('装修前准备')
    expect(searchIndex).toContain('标准与一手来源索引')
    expect(searchIndex).not.toContain('装修宝典 V2 设计说明')
    expect(searchIndex).not.toContain('P0/P1 disposition ledger')
  })

  it('renders a purposeful first-page hierarchy and its three quick entrances', async () => {
    const html = await readFile(resolve(dist, 'index.html'), 'utf8')

    expect(html).toContain('把装修决策变成可复核的流程')
    expect(html).toContain('不替代专业设计、计算、检测或审批')
    expect(html).toContain('装修阶段路线图')
    expect(html).toContain(`href="${siteHref('/guide/')}"`)
    expect(html).toMatch(new RegExp(`href="${siteHref('/guide/01-planning')}(?:\\.html)?"`))
    expect(html).toContain(`href="${siteHref('/appendices/')}"`)
  })

  it('renders the chapter date derived from its frontmatter', async () => {
    const source = await readFile(resolve(root, 'guide/03-windows.md'), 'utf8')
    const { data } = matter(source)
    const expectedDate = data.lastReviewed instanceof Date
      ? data.lastReviewed.toISOString().slice(0, 10)
      : String(data.lastReviewed)
    const html = await readFile(resolve(dist, 'guide/03-windows.html'), 'utf8')

    expect(html).toContain(`<time datetime="${expectedDate}">${expectedDate}</time>`)
  })

  it('ships legacy route compatibility in the application used by the 404 page', async () => {
    const themeChunks = await fg('assets/chunks/theme.*.js', { cwd: dist, onlyFiles: true })
    const [notFoundHtml, themeRuntime] = await Promise.all([
      readFile(resolve(dist, '404.html'), 'utf8'),
      readFile(resolve(dist, themeChunks[0]), 'utf8')
    ])

    expect(themeChunks).toHaveLength(1)
    expect(notFoundHtml).toMatch(/<script[^>]+type="module"/)
    expect(themeRuntime).toContain('"01-windows":"/guide/03-windows"')
    expect(themeRuntime).toContain('/guide/03-windows')
    expect(themeRuntime).toContain('"10-acceptance":"/guide/12-acceptance-move-in"')
  })
})
