import { send, sendRedirect, setResponseHeader } from 'h3'
import { buildDegradationKey } from '../utils/degradation-key'
import { pageHtmlCache } from '../utils/degradation-cache'

/**
 * When URL already has `degraded=true`, serve cached HTML directly (skip re-render loop).
 */
export default defineEventHandler((event) => {
  const url = getRequestURL(event)
  if (url.pathname.startsWith('/api')) return
  if (url.pathname.startsWith('/_nuxt')) return
  if (url.searchParams.get('degraded') !== 'true') return

  const key = buildDegradationKey(event)
  if (!key) return

  const html = pageHtmlCache.get(key)
  if (!html) {
    const next = new URL(url.toString())
    next.searchParams.delete('degraded')
    return sendRedirect(event, next.toString(), 302)
  }

  setResponseHeader(event, 'X-Degraded', 'true')
  setResponseHeader(event, 'content-type', 'text/html; charset=utf-8')
  return send(event, html, 'text/html')
})
