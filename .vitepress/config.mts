import { defineConfig } from 'vitepress'
import { NAV_ITEMS, SIDEBAR_ITEMS } from './navigation.mjs'

export default defineConfig({
  lang: 'zh-CN',
  title: '装修宝典',
  base: process.env.GITHUB_ACTIONS ? '/decoration-book/' : '/',
  lastUpdated: true,
  themeConfig: {
    nav: NAV_ITEMS,
    search: {
      provider: 'local'
    },
    outline: {
      level: [2, 3]
    },
    sidebar: {
      '/guide/': [
        {
          text: '装修指南',
          items: SIDEBAR_ITEMS
        }
      ],
      '/appendices/': [
        {
          text: '附录',
          items: [{ text: '附录索引', link: '/appendices/' }]
        }
      ]
    }
  }
})
