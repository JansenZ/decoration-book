import { describe, expect, it } from 'vitest'

const loadChapterMeta = () => import('../.vitepress/theme/chapter-meta.mjs')

describe('chapter metadata view model', () => {
  it('normalizes a YAML date and preserves an explicit risk level', async () => {
    const { createChapterMeta } = await loadChapterMeta()

    expect(createChapterMeta({
      lastReviewed: new Date('2026-08-20T00:00:00.000Z'),
      riskLevel: 'high'
    })).toEqual({
      reviewDate: '2026-08-20',
      reviewLabel: '2026-08-20',
      risk: { level: 'high', label: '高风险专业复核', symbol: '◆' }
    })
  })

  it('keeps missing review dates out of datetime attributes', async () => {
    const { createChapterMeta } = await loadChapterMeta()

    const meta = createChapterMeta({ riskLevel: 'low' })

    expect(meta.reviewDate).toBeNull()
    expect(meta.reviewLabel).toBe('待复核')
  })

  it('shows missing or invalid risk as unknown instead of silently using medium', async () => {
    const { createChapterMeta } = await loadChapterMeta()

    expect(createChapterMeta({ lastReviewed: '2026-08-20' }).risk).toEqual({
      level: 'unknown',
      label: '风险等级待复核',
      symbol: '◇'
    })
    expect(createChapterMeta({ lastReviewed: '2026-08-20', riskLevel: 'critical' }).risk.level)
      .toBe('unknown')
  })
})
