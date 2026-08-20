import siteConfig from '../.vitepress/config.mts'
import { describe, expect, it } from 'vitest'

describe('public site configuration', () => {
  it('uses a compact top navigation while retaining the separate guide contract', async () => {
    const { NAV_ITEMS, TOP_NAV_ITEMS } = await import('../.vitepress/navigation.mjs')

    expect(NAV_ITEMS).toHaveLength(12)
    expect(TOP_NAV_ITEMS).toEqual([
      { text: '使用说明', link: '/guide/' },
      { text: '装修指南', link: '/guide/01-planning' },
      { text: '附录', link: '/appendices/' }
    ])
    expect(siteConfig.themeConfig.nav).toEqual(TOP_NAV_ITEMS)
    expect(siteConfig.themeConfig.nav).not.toEqual(NAV_ITEMS)
  })

  it('configures every visible default-theme and local-search label in Chinese', () => {
    const theme = siteConfig.themeConfig
    const translations = theme.search.options.translations

    expect(theme.sidebarMenuLabel).toBe('菜单')
    expect(theme.outline.label).toBe('本页目录')
    expect(theme.darkModeSwitchLabel).toBe('外观')
    expect(theme.lastUpdated.text).toBe('最后更新')
    expect(theme.docFooter).toEqual({ prev: '上一页', next: '下一页' })
    expect(theme.returnToTopLabel).toBe('返回顶部')
    expect(theme.skipToContentLabel).toBe('跳转到正文')
    expect(theme.notFound).toEqual(expect.objectContaining({
      title: '页面未找到',
      linkText: '返回首页'
    }))
    expect(translations.button).toEqual({
      buttonText: '搜索',
      buttonAriaLabel: '搜索文档'
    })
    expect(translations.modal).toEqual(expect.objectContaining({
      noResultsText: '未找到相关结果，请更换关键词或浏览目录',
      resetButtonTitle: '清除查询',
      backButtonTitle: '关闭搜索'
    }))
  })

  it('excludes repository-only Markdown from page generation and local search', () => {
    expect(siteConfig.srcExclude).toEqual(expect.arrayContaining([
      'docs/**',
      '.superpowers/**',
      'README.md',
      'CONTRIBUTING.md',
      'MIGRATION.md'
    ]))
  })
})
