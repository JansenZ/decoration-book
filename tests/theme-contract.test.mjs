import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const themePath = file => resolve(process.cwd(), '.vitepress/theme', file)

describe('documentation theme contract', () => {
  it('provides chapter metadata, responsive tables, print styles, and reduced motion', async () => {
    const [layout, metaComponent, metaModel, css] = await Promise.all([
      readFile(themePath('ThemeLayout.vue'), 'utf8'),
      readFile(themePath('ChapterMeta.vue'), 'utf8'),
      readFile(themePath('chapter-meta.mjs'), 'utf8'),
      readFile(themePath('style.css'), 'utf8')
    ])

    expect(layout).toContain('#doc-before')
    expect(metaComponent).toContain('createChapterMeta')
    expect(metaModel).toContain('frontmatter.lastReviewed')
    expect(metaModel).toContain('frontmatter.riskLevel')
    expect(css).toContain('overflow-x: auto')
    expect(css).toContain('@media print')
    expect(css).toContain('prefers-reduced-motion')
  })
})
