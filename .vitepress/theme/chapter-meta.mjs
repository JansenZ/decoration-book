const RISK_DETAILS = Object.freeze({
  high: Object.freeze({ level: 'high', label: '高风险专业复核', symbol: '◆' }),
  medium: Object.freeze({ level: 'medium', label: '中风险条件建议', symbol: '▲' }),
  low: Object.freeze({ level: 'low', label: '低风险通用信息', symbol: '●' }),
  unknown: Object.freeze({ level: 'unknown', label: '风险等级待复核', symbol: '◇' })
})

function normalizeReviewDate(value) {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10)
  }

  if (typeof value !== 'string') {
    return null
  }

  const match = value.match(/^(\d{4}-\d{2}-\d{2})(?:T|$)/u)
  return match?.[1] ?? null
}

export function createChapterMeta(frontmatter = {}) {
  const reviewDate = normalizeReviewDate(frontmatter.lastReviewed)
  const risk = Object.hasOwn(RISK_DETAILS, frontmatter.riskLevel)
    ? RISK_DETAILS[frontmatter.riskLevel]
    : RISK_DETAILS.unknown

  return {
    reviewDate,
    reviewLabel: reviewDate ?? '待复核',
    risk
  }
}
