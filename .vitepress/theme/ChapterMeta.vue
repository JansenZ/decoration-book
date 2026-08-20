<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import { createChapterMeta } from './chapter-meta.mjs'

const { frontmatter, page } = useData()

const isGuidePage = computed(() => page.value.relativePath.startsWith('guide/'))
const meta = computed(() => createChapterMeta(frontmatter.value))
</script>

<template>
  <section v-if="isGuidePage" class="chapter-meta" aria-label="章节复核信息">
    <p class="review-date">
      <span aria-hidden="true">更新</span>
      最后复核日期：<time v-if="meta.reviewDate" :datetime="meta.reviewDate">{{ meta.reviewLabel }}</time>
      <span v-else class="pending-review">{{ meta.reviewLabel }}</span>
    </p>
    <p class="risk-level" :class="`risk-${meta.risk.level}`">
      <span class="risk-symbol" aria-hidden="true">{{ meta.risk.symbol }}</span>
      <span>风险等级：{{ meta.risk.label }}</span>
    </p>
  </section>
</template>
