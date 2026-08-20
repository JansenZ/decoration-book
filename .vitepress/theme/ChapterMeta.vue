<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'

type RiskLevel = 'high' | 'medium' | 'low'

const { frontmatter, page } = useData()

const riskDetails: Record<RiskLevel, { label: string; symbol: string }> = {
  high: { label: '高风险专业复核', symbol: '◆' },
  medium: { label: '中风险条件建议', symbol: '▲' },
  low: { label: '低风险通用信息', symbol: '●' }
}

const isGuidePage = computed(() => page.value.relativePath.startsWith('guide/'))
const lastReviewed = computed(() => {
  const value = frontmatter.value.lastReviewed
  if (!value) return '待复核'

  const text = value instanceof Date ? value.toISOString() : String(value)
  return text.match(/^(\d{4}-\d{2}-\d{2})(?:T|$)/)?.[1] ?? text
})
const riskLevel = computed<RiskLevel>(() => {
  const level = frontmatter.value.riskLevel
  return level === 'high' || level === 'medium' || level === 'low' ? level : 'medium'
})
const risk = computed(() => riskDetails[riskLevel.value])
</script>

<template>
  <section v-if="isGuidePage" class="chapter-meta" aria-label="章节复核信息">
    <p class="review-date">
      <span aria-hidden="true">更新</span>
      最后复核日期：<time :datetime="lastReviewed">{{ lastReviewed }}</time>
    </p>
    <p class="risk-level" :class="`risk-${riskLevel}`">
      <span class="risk-symbol" aria-hidden="true">{{ risk.symbol }}</span>
      <span>风险等级：{{ risk.label }}</span>
    </p>
  </section>
</template>
