import { resolveLegacyRedirect } from '../legacy-redirects.mjs'

export function installLegacyRedirectClient({
  eventTarget,
  getLocation,
  getBase,
  replace
}) {
  const redirect = () => {
    const location = getLocation()
    const target = resolveLegacyRedirect({
      pathname: location.pathname,
      hash: location.hash,
      base: getBase()
    })

    if (target) replace(target)
  }

  eventTarget.addEventListener('hashchange', redirect)
  redirect()

  return {
    redirect,
    dispose() {
      eventTarget.removeEventListener('hashchange', redirect)
    }
  }
}
