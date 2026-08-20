import { access } from 'node:fs/promises'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

import { NAV_ITEMS } from '../.vitepress/navigation.mjs'

const expectedLinks = [
  '/guide/01-planning',
  '/guide/02-structure',
  '/guide/03-windows',
  '/guide/04-utilities',
  '/guide/05-tiling-waterproofing',
  '/guide/06-carpentry-flooring',
  '/guide/07-painting',
  '/guide/08-hvac',
  '/guide/09-kitchen-bath-furniture',
  '/guide/10-smart-home-network',
  '/guide/11-budget-contract',
  '/guide/12-acceptance-move-in'
]

describe('navigation contract', () => {
  it('contains each guide link exactly once', () => {
    const links = NAV_ITEMS.map(item => item.link)

    expect(links).toEqual(expectedLinks)
    expect(new Set(links)).toHaveLength(links.length)
  })

  it('links to an existing Markdown page', async () => {
    await Promise.all(
      NAV_ITEMS.map(item => access(resolve(process.cwd(), `.${item.link}.md`)))
    )
  })
})
