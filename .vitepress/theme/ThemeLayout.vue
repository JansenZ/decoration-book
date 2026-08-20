<script setup lang="ts">
import DefaultTheme from 'vitepress/theme'
import ChapterMeta from './ChapterMeta.vue'
</script>

<template>
  <DefaultTheme.Layout>
    <template #doc-before>
      <ChapterMeta />
    </template>
  </DefaultTheme.Layout>
</template>
