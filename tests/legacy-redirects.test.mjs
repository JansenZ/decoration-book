import { describe, expect, it } from 'vitest'

const loadRedirects = () => import('../.vitepress/legacy-redirects.mjs')

const legacyRoutes = [
  ['00-intro', '/guide/'],
  ['01-windows', '/guide/03-windows'],
  ['02-hydro-electric', '/guide/04-utilities'],
  ['03-carpentry', '/guide/06-carpentry-flooring'],
  ['04-tiling', '/guide/05-tiling-waterproofing'],
  ['05-painting', '/guide/07-painting'],
  ['06-hvac', '/guide/08-hvac'],
  ['07-smart-home', '/guide/10-smart-home-network'],
  ['08-furniture', '/guide/09-kitchen-bath-furniture'],
  ['09-budget', '/guide/11-budget-contract'],
  ['10-acceptance', '/guide/12-acceptance-move-in']
]

const legacyHashes = [
  ['intro', '/guide/'],
  ['windows', '/guide/03-windows'],
  ['hydro', '/guide/04-utilities'],
  ['carpentry', '/guide/06-carpentry-flooring'],
  ['tiling', '/guide/05-tiling-waterproofing'],
  ['painting', '/guide/07-painting'],
  ['hvac', '/guide/08-hvac'],
  ['smart', '/guide/10-smart-home-network'],
  ['furniture', '/guide/09-kitchen-bath-furniture'],
  ['budget', '/guide/11-budget-contract'],
  ['acceptance', '/guide/12-acceptance-move-in']
]

describe('legacy route compatibility', () => {
  it('maps every removed chapter route without publishing the old content', async () => {
    const { resolveLegacyRedirect } = await loadRedirects()

    for (const [legacyName, target] of legacyRoutes) {
      expect(resolveLegacyRedirect({
        pathname: `/chapters/${legacyName}.md`,
        hash: '',
        base: '/'
      })).toBe(target)
    }
  })

  it('maps every old SPA hash on the root and index page', async () => {
    const { resolveLegacyRedirect } = await loadRedirects()

    for (const [legacyHash, target] of legacyHashes) {
      expect(resolveLegacyRedirect({
        pathname: '/index.html',
        hash: `#${legacyHash}`,
        base: '/'
      })).toBe(target)
    }
  })

  it('prefixes redirect targets with the configured VitePress base', async () => {
    const { resolveLegacyRedirect } = await loadRedirects()

    expect(resolveLegacyRedirect({
      pathname: '/decoration-book/chapters/06-hvac.html',
      hash: '',
      base: '/decoration-book/'
    })).toBe('/decoration-book/guide/08-hvac')

    expect(resolveLegacyRedirect({
      pathname: '/decoration-book/',
      hash: '#acceptance',
      base: '/decoration-book/'
    })).toBe('/decoration-book/guide/12-acceptance-move-in')
  })

  it('does not redirect unrelated, outside-base, or attacker-controlled locations', async () => {
    const { resolveLegacyRedirect } = await loadRedirects()

    expect(resolveLegacyRedirect({ pathname: '/guide/03-windows', hash: '', base: '/' })).toBeNull()
    expect(resolveLegacyRedirect({ pathname: '/chapters/01-windows', hash: '', base: '/decoration-book/' })).toBeNull()
    expect(resolveLegacyRedirect({ pathname: '/', hash: '#https://evil.example', base: '/' })).toBeNull()
    expect(resolveLegacyRedirect({ pathname: '/chapters/../../admin', hash: '', base: '/' })).toBeNull()
  })

  it('redirects a legacy hash reached through same-document hash navigation', async () => {
    const { installLegacyRedirectClient } = await import('../.vitepress/theme/legacy-redirect-client.mjs')
    const listeners = new Map()
    const location = { pathname: '/', hash: '' }
    const replacements = []
    const eventTarget = {
      addEventListener(type, listener) {
        listeners.set(type, listener)
      },
      removeEventListener(type, listener) {
        if (listeners.get(type) === listener) listeners.delete(type)
      }
    }

    const controller = installLegacyRedirectClient({
      eventTarget,
      getLocation: () => location,
      getBase: () => '/',
      replace: target => replacements.push(target)
    })

    expect(replacements).toEqual([])
    expect(listeners.has('hashchange')).toBe(true)

    location.hash = '#windows'
    listeners.get('hashchange')()

    expect(replacements).toEqual(['/guide/03-windows'])

    controller.dispose()
    expect(listeners.has('hashchange')).toBe(false)
  })
})
