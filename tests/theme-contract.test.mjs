import { execFile } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { promisify } from 'node:util'
import { describe, expect, it } from 'vitest'

const themePath = file => resolve(process.cwd(), '.vitepress/theme', file)
const execFileAsync = promisify(execFile)

describe('documentation theme contract', () => {
  it('provides chapter metadata, responsive tables, print styles, and reduced motion', async () => {
    const [layout, meta, css] = await Promise.all([
      readFile(themePath('ThemeLayout.vue'), 'utf8'),
      readFile(themePath('ChapterMeta.vue'), 'utf8'),
      readFile(themePath('style.css'), 'utf8')
    ])

    expect(layout).toContain('#doc-before')
    expect(meta).toContain('lastReviewed')
    expect(meta).toContain('riskLevel')
    expect(css).toContain('overflow-x: auto')
    expect(css).toContain('@media print')
    expect(css).toContain('prefers-reduced-motion')
  })

  it('renders a concise last-reviewed date from YAML frontmatter', async () => {
    await execFileAsync('volta', ['run', '--node', '20.20.2', 'npm', 'run', 'build'], {
      cwd: process.cwd()
    })
    const html = await readFile(resolve(process.cwd(), '.vitepress/dist/guide/03-windows.html'), 'utf8')

    expect(html).toContain('<time datetime="2026-08-20">2026-08-20</time>')
  }, 15_000)
})
