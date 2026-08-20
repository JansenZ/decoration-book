import { execFile } from 'node:child_process'
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'

import { auditContent } from '../scripts/content-audit-lib.mjs'

const temporaryRoots = []
const execFileAsync = promisify(execFile)
const cliPath = fileURLToPath(new URL('../scripts/content-audit.mjs', import.meta.url))

async function createContentRoot(files) {
  const rootDir = await mkdtemp(join(tmpdir(), 'content-audit-'))
  temporaryRoots.push(rootDir)

  await Promise.all(
    Object.entries(files).map(async ([relativePath, content]) => {
      const filePath = join(rootDir, relativePath)
      await mkdir(join(filePath, '..'), { recursive: true })
      await writeFile(filePath, content)
    })
  )

  return rootDir
}

function completeFrontmatter(overrides = {}) {
  return {
    title: '完整章节',
    description: '用于验证内容审计的完整章节。',
    lastReviewed: '2026-08-20',
    riskLevel: 'low',
    scope: '测试范围',
    sources: [{ title: '官方来源', url: 'https://example.gov/source' }],
    ...overrides
  }
}

function markdown(frontmatter, body = '正文。') {
  const fields = Object.entries(frontmatter)
    .map(([key, value]) => {
      if (Array.isArray(value)) {
        return `${key}:\n${value.map(item => `  - title: ${item.title}\n    url: ${item.url}`).join('\n')}`
      }

      return `${key}: ${value}`
    })
    .join('\n')

  return `---\n${fields}\n---\n\n${body}\n`
}

afterEach(async () => {
  await Promise.all(temporaryRoots.splice(0).map(rootDir => rm(rootDir, { recursive: true, force: true })))
})

describe('content audit', () => {
  it('reports missing required frontmatter', async () => {
    const rootDir = await createContentRoot({
      'guide/chapter.md': '---\ntitle: 缺少元数据\n---\n\n正文。\n'
    })

    const issues = await auditContent({ rootDir })

    expect(issues).toContainEqual(expect.objectContaining({
      file: 'guide/chapter.md',
      rule: 'frontmatter',
      message: expect.stringContaining('description')
    }))
  })

  it('reports an invalid risk level', async () => {
    const rootDir = await createContentRoot({
      'guide/chapter.md': markdown(completeFrontmatter({ riskLevel: 'critical' }))
    })

    const issues = await auditContent({ rootDir })

    expect(issues).toContainEqual(expect.objectContaining({
      file: 'guide/chapter.md',
      rule: 'frontmatter',
      message: expect.stringContaining('riskLevel')
    }))
  })

  it('reports sources without a title and HTTPS URL', async () => {
    const rootDir = await createContentRoot({
      'guide/chapter.md': markdown(completeFrontmatter({
        sources: [{ title: '', url: 'http://example.gov/source' }]
      }))
    })

    const issues = await auditContent({ rootDir })

    expect(issues).toContainEqual(expect.objectContaining({
      file: 'guide/chapter.md',
      rule: 'frontmatter',
      message: expect.stringContaining('sources')
    }))
  })

  it('reports duplicate navigation slugs', async () => {
    const rootDir = await createContentRoot({
      'guide/first.md': markdown(completeFrontmatter({ slug: 'same-page' })),
      'appendices/second.md': markdown(completeFrontmatter({ slug: 'same-page' }))
    })

    const issues = await auditContent({ rootDir })

    expect(issues).toContainEqual(expect.objectContaining({
      file: 'appendices/second.md',
      rule: 'navigation-slug',
      message: expect.stringContaining('same-page')
    }))
  })

  it('reports missing relative markdown links', async () => {
    const rootDir = await createContentRoot({
      'guide/chapter.md': markdown(completeFrontmatter(), '[缺失页面](./missing.md)')
    })

    const issues = await auditContent({ rootDir })

    expect(issues).toContainEqual(expect.objectContaining({
      file: 'guide/chapter.md',
      rule: 'relative-link',
      message: expect.stringContaining('./missing.md')
    }))
  })

  it('reports missing relative markdown links with an optional title', async () => {
    const rootDir = await createContentRoot({
      'guide/chapter.md': markdown(completeFrontmatter(), '[缺失页面](./missing.md "页面标题")')
    })

    const issues = await auditContent({ rootDir })

    expect(issues).toContainEqual(expect.objectContaining({
      file: 'guide/chapter.md',
      rule: 'relative-link',
      message: expect.stringContaining('./missing.md')
    }))
  })

  it('reports sources with malformed HTTPS URLs', async () => {
    const rootDir = await createContentRoot({
      'guide/chapter.md': markdown(completeFrontmatter({
        sources: [{ title: '官方来源', url: 'https://' }]
      }))
    })

    const issues = await auditContent({ rootDir })

    expect(issues).toContainEqual(expect.objectContaining({
      file: 'guide/chapter.md',
      rule: 'frontmatter',
      message: expect.stringContaining('sources')
    }))
  })

  it('reports banned unsafe phrases', async () => {
    const unsafeMagnetPhrase = ['磁铁', '测试（不吸）'].join('')
    const rootDir = await createContentRoot({
      'guide/chapter.md': markdown(completeFrontmatter(), `不要使用${unsafeMagnetPhrase}。`)
    })

    const issues = await auditContent({ rootDir })

    expect(issues).toContainEqual(expect.objectContaining({
      file: 'guide/chapter.md',
      rule: 'unsafe-phrase',
      message: expect.stringContaining(unsafeMagnetPhrase)
    }))
  })

  it('accepts a complete chapter with an official source', async () => {
    const rootDir = await createContentRoot({
      'guide/chapter.md': markdown(completeFrontmatter())
    })

    await expect(auditContent({ rootDir })).resolves.toEqual([])
  })

  it('prints each CLI issue on its own line and exits 1', async () => {
    const rootDir = await createContentRoot({
      'guide/chapter.md': '正文。\n'
    })

    await expect(execFileAsync(process.execPath, [cliPath], { cwd: rootDir }))
      .rejects.toMatchObject({
        code: 1,
        stdout: 'guide/chapter.md [frontmatter] missing required frontmatter keys: title, description, lastReviewed, riskLevel, scope, sources\n'
      })
  })
})
