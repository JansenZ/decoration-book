export const LEGACY_ROUTE_REDIRECTS = Object.freeze({
  '00-intro': '/guide/',
  '01-windows': '/guide/03-windows',
  '02-hydro-electric': '/guide/04-utilities',
  '03-carpentry': '/guide/06-carpentry-flooring',
  '04-tiling': '/guide/05-tiling-waterproofing',
  '05-painting': '/guide/07-painting',
  '06-hvac': '/guide/08-hvac',
  '07-smart-home': '/guide/10-smart-home-network',
  '08-furniture': '/guide/09-kitchen-bath-furniture',
  '09-budget': '/guide/11-budget-contract',
  '10-acceptance': '/guide/12-acceptance-move-in'
})

export const LEGACY_HASH_REDIRECTS = Object.freeze({
  intro: '/guide/',
  windows: '/guide/03-windows',
  hydro: '/guide/04-utilities',
  carpentry: '/guide/06-carpentry-flooring',
  tiling: '/guide/05-tiling-waterproofing',
  painting: '/guide/07-painting',
  hvac: '/guide/08-hvac',
  smart: '/guide/10-smart-home-network',
  furniture: '/guide/09-kitchen-bath-furniture',
  budget: '/guide/11-budget-contract',
  acceptance: '/guide/12-acceptance-move-in'
})

function normalizeBase(base) {
  if (typeof base !== 'string') return null

  const value = base.trim()

  if (!/^\/(?:[a-z\d._-]+\/)*$/iu.test(value)) {
    return null
  }

  return value
}

function stripBase(pathname, base) {
  if (typeof pathname !== 'string' || !pathname.startsWith('/')) {
    return null
  }

  if (base === '/') {
    return pathname
  }

  const baseRoot = base.slice(0, -1)

  if (pathname === baseRoot) {
    return '/'
  }

  return pathname.startsWith(base) ? pathname.slice(baseRoot.length) : null
}

function withBase(target, base) {
  return base === '/' ? target : `${base.slice(0, -1)}${target}`
}

export function resolveLegacyRedirect({ pathname, hash = '', base = '/' } = {}) {
  const normalizedBase = normalizeBase(base)

  if (!normalizedBase) return null

  const localPath = stripBase(pathname, normalizedBase)

  if (!localPath || localPath.includes('..')) return null

  const routeMatch = localPath.match(/^\/chapters\/([a-z\d-]+)(?:\.(?:md|html))?\/?$/iu)

  if (routeMatch) {
    const target = LEGACY_ROUTE_REDIRECTS[routeMatch[1]]
    return target ? withBase(target, normalizedBase) : null
  }

  if (localPath !== '/' && localPath !== '/index.html') {
    return null
  }

  const legacyHash = typeof hash === 'string' && hash.startsWith('#')
    ? hash.slice(1)
    : ''
  const target = LEGACY_HASH_REDIRECTS[legacyHash]

  return target ? withBase(target, normalizedBase) : null
}
