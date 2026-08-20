import { defineConfig } from 'vitepress'
import { SIDEBAR_ITEMS, TOP_NAV_ITEMS } from './navigation.mjs'

export default defineConfig({
  lang: 'zh-CN',
  title: '装修宝典',
  description: '从装修前准备到验收入住的条件化决策与核验指南',
  base: process.env.GITHUB_ACTIONS ? '/decoration-book/' : '/',
  srcExclude: [
    'docs/**',
    '.superpowers/**',
    'README.md',
    'CONTRIBUTING.md',
    'MIGRATION.md'
  ],
  lastUpdated: true,
  themeConfig: {
    nav: TOP_NAV_ITEMS,
    search: {
      provider: 'local',
      options: {
        translations: {
          button: {
            buttonText: '搜索',
            buttonAriaLabel: '搜索文档'
          },
          modal: {
            displayDetails: '显示详细列表',
            resetButtonTitle: '清除查询',
            backButtonTitle: '关闭搜索',
            noResultsText: '未找到相关结果，请更换关键词或浏览目录',
            footer: {
              selectText: '选择',
              selectKeyAriaLabel: '回车键',
              navigateText: '切换',
              navigateUpKeyAriaLabel: '向上导航',
              navigateDownKeyAriaLabel: '向下导航',
              closeText: '关闭',
              closeKeyAriaLabel: 'Escape 键'
            }
          }
        }
      }
    },
    outline: {
      level: [2, 3],
      label: '本页目录'
    },
    lastUpdated: {
      text: '最后更新',
      formatOptions: {
        dateStyle: 'long',
        forceLocale: true
      }
    },
    docFooter: {
      prev: '上一页',
      next: '下一页'
    },
    darkModeSwitchLabel: '外观',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',
    sidebarMenuLabel: '菜单',
    returnToTopLabel: '返回顶部',
    langMenuLabel: '切换语言',
    skipToContentLabel: '跳转到正文',
    notFound: {
      code: '404',
      title: '页面未找到',
      quote: '链接可能已迁移；旧版章节链接会自动转到新指南。',
      linkLabel: '返回首页',
      linkText: '返回首页'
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
