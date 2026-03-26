import { defineNuxtModule } from '@nuxt/kit'
import {
  buildDegradationKey,
  isUserRelatedRequest,
} from '../server/utils/degradation-key'
import { pageHtmlCache } from '../server/utils/degradation-cache'

export default defineNuxtModule({
  meta: { name: 'degradation-cache' },
  setup(_options, nuxt) {
    nuxt.hooks.hook('render:html', (html, ctx) => {
      const event = (ctx as { event?: import('h3').H3Event }).event
      if (!event) return
      if (isUserRelatedRequest(event)) return
      const key = buildDegradationKey(event)
      if (!key) return
      pageHtmlCache.set(key, html)
    })
  },
})
