import type { H3Error, H3Event } from 'h3'
import {
  getRequestURL,
  send,
  sendRedirect,
  setResponseHeader,
} from 'h3'
import { buildDegradationKey } from './utils/degradation-key'
import { pageHtmlCache } from './utils/degradation-cache'

/**
 * On SSR error: redirect once to `?degraded=true`, then serve cached HTML from middleware
 * or return cached HTML with `X-Degraded` when already on degraded URL.
 */
export default async function errorHandler(error: H3Error, event: H3Event) {
  const url = getRequestURL(event)
  if (url.pathname.startsWith('/api')) throw error

  const key = buildDegradationKey(event)
  if (!key) throw error

  const html = pageHtmlCache.get(key)
  if (!html) throw error

  if (url.searchParams.get('degraded') !== 'true') {
    const next = new URL(url.toString())
    next.searchParams.set('degraded', 'true')
    return sendRedirect(event, next.toString(), 302)
  }

  setResponseHeader(event, 'X-Degraded', 'true')
  setResponseHeader(event, 'content-type', 'text/html; charset=utf-8')
  await send(event, html, 'text/html')
}
