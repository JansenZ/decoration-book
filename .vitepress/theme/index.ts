import DefaultTheme from 'vitepress/theme'
import ThemeLayout from './ThemeLayout.vue'
import { installLegacyRedirectClient } from './legacy-redirect-client.mjs'
import './style.css'

export default {
  extends: DefaultTheme,
  Layout: ThemeLayout,
  enhanceApp({ router, siteData }) {
    if (typeof window === 'undefined') return

    const controller = installLegacyRedirectClient({
      eventTarget: window,
      getLocation: () => window.location,
      getBase: () => siteData.value.base,
      replace: target => window.location.replace(target)
    })
    const previousAfterRouteChange = router.onAfterRouteChange

    router.onAfterRouteChange = async to => {
      await previousAfterRouteChange?.(to)
      controller.redirect()
    }
  }
}
