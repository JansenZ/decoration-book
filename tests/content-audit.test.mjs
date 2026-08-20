import { execFile } from 'node:child_process'
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'

import {
  auditContent,
  BANNED_UNSAFE_PHRASES
} from '../scripts/content-audit-lib.mjs'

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
    sources: [{ title: '官方来源', url: 'https://openstd.samr.gov.cn/bzgk/gb/index' }],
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

  it('reports required metadata with empty or incorrect value types', async () => {
    const rootDir = await createContentRoot({
      'guide/chapter.md': markdown(completeFrontmatter({
        title: '   ',
        description: 42,
        scope: null
      }))
    })

    const issues = await auditContent({ rootDir })
    const messages = issues
      .filter(issue => issue.rule === 'frontmatter')
      .map(issue => issue.message)

    expect(messages).toEqual(expect.arrayContaining([
      'title must be a non-empty string',
      'description must be a non-empty string',
      'scope must be a non-empty string'
    ]))
  })

  it('reports a review date that is not an exact valid YYYY-MM-DD value', async () => {
    const rootDir = await createContentRoot({
      'guide/chapter.md': markdown(completeFrontmatter({ lastReviewed: '2026/08/20' }))
    })

    const issues = await auditContent({ rootDir })

    expect(issues).toContainEqual(expect.objectContaining({
      file: 'guide/chapter.md',
      rule: 'frontmatter',
      message: 'lastReviewed must be a valid date in YYYY-MM-DD format'
    }))
  })

  it('rejects a lookalike host that is not an approved official or first-party source', async () => {
    const rootDir = await createContentRoot({
      'guide/chapter.md': markdown(completeFrontmatter({
        sources: [{
          title: '伪装的标准来源',
          url: 'https://openstd.samr.gov.cn.evil.example/bzgk/gb/index'
        }]
      }))
    })

    const issues = await auditContent({ rootDir })

    expect(issues).toContainEqual(expect.objectContaining({
      file: 'guide/chapter.md',
      rule: 'source-host',
      message: expect.stringContaining('openstd.samr.gov.cn.evil.example')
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

  it('exports all six runtime-assembled unsafe phrases and reports every match', async () => {
    const expectedPhrases = [
      ['磁铁', '测试（不吸）'].join(''),
      ['打火机', ' | 检查通风'].join(''),
      ['烧一', '烧：'].join(''),
      ['压力≤', '-0.1MPa'].join(''),
      ['一根管内电线', '≤3 根'].join(''),
      ['法国 A+ | 法国最高环保标准 | VOC', '≤10g/L'].join('')
    ]
    const rootDir = await createContentRoot({
      'guide/chapter.md': markdown(completeFrontmatter(), expectedPhrases.join('\n'))
    })

    const issues = await auditContent({ rootDir })

    expect(BANNED_UNSAFE_PHRASES).toEqual(expectedPhrases)
    expect(issues.filter(issue => issue.rule === 'unsafe-phrase'))
      .toEqual(expectedPhrases.map(phrase => ({
        file: 'guide/chapter.md',
        rule: 'unsafe-phrase',
        message: `contains banned unsafe phrase: ${phrase}`
      })))
  })

  it('reports missing root-relative VitePress routes', async () => {
    const rootDir = await createContentRoot({
      'guide/chapter.md': markdown(completeFrontmatter(), '[不存在的页面](/guide/missing)')
    })

    const issues = await auditContent({ rootDir })

    expect(issues).toContainEqual(expect.objectContaining({
      file: 'guide/chapter.md',
      rule: 'internal-route',
      message: expect.stringContaining('/guide/missing')
    }))
  })

  it('reports missing anchors on root-relative and same-page links', async () => {
    const rootDir = await createContentRoot({
      'guide/chapter.md': markdown(
        completeFrontmatter(),
        '## 本节\n\n[本节](#本节)\n\n[缺失跨页锚点](/appendices/target#不存在)\n\n[缺失本页锚点](#也不存在)'
      ),
      'appendices/target.md': markdown(completeFrontmatter(), '## 存在的段落')
    })

    const issues = await auditContent({ rootDir })
    const anchorIssues = issues.filter(issue => issue.rule === 'internal-anchor')

    expect(anchorIssues).toHaveLength(2)
    expect(anchorIssues.map(issue => issue.message)).toEqual(expect.arrayContaining([
      expect.stringContaining('/appendices/target#不存在'),
      expect.stringContaining('#也不存在')
    ]))
  })

  it('requires the two exact safe equations in the budget chapter', async () => {
    const rootDir = await createContentRoot({
      'guide/11-budget-contract.md': markdown(
        completeFrontmatter(),
        '可分配预算 = 总资金 - 应急备用金'
      )
    })

    const issues = await auditContent({ rootDir })

    expect(issues).toContainEqual(expect.objectContaining({
      file: 'guide/11-budget-contract.md',
      rule: 'budget-equation',
      message: expect.stringContaining('各专业预算之和 = 可分配预算')
    }))
  })

  it('rejects an old 110-percent budget formula even when safe equations are present', async () => {
    const rootDir = await createContentRoot({
      'guide/11-budget-contract.md': markdown(
        completeFrontmatter(),
        [
          '可分配预算 = 总资金 - 应急备用金',
          '各专业预算之和 = 可分配预算',
          '总预算 = 基础预算 × 110%'
        ].join('\n')
      )
    })

    const issues = await auditContent({ rootDir })

    expect(issues).toContainEqual(expect.objectContaining({
      file: 'guide/11-budget-contract.md',
      rule: 'budget-equation',
      message: expect.stringContaining('110%')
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
