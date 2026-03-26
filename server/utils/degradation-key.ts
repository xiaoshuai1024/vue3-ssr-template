import type { H3Event } from 'h3'
import { getRequestHeader, getRequestURL } from 'h3'
import { normalizePathname } from './normalize-url'

export { normalizePathname } from './normalize-url'

export function getDeviceType(event: H3Event): string {
  const custom = getRequestHeader(event, 'x-device-type')
  if (custom) return String(custom).toLowerCase()
  const mobile = getRequestHeader(event, 'sec-ch-ua-mobile')
  if (mobile === '?1') return 'mobile'
  const ua = getRequestHeader(event, 'user-agent') || ''
  return /Mobile|Android|iPhone/i.test(ua) ? 'mobile' : 'desktop'
}

export function getLang(event: H3Event): string {
  const fromHeader = getRequestHeader(event, 'x-locale')
  if (fromHeader) return String(fromHeader)
  const path = getRequestURL(event).pathname
  const m = path.match(/^\/(en|zh)(?:\/|$)/)
  if (m) return m[1]!
  return 'en'
}

export function buildDegradationKey(event: H3Event): string {
  if (isUserRelatedRequest(event)) {
    return ''
  }
  const url = getRequestURL(event)
  const lang = getLang(event)
  const deviceType = getDeviceType(event)
  const path = normalizePathname(url)
  return `${lang}::${deviceType}::${path}`
}

export function isUserRelatedRequest(event: H3Event): boolean {
  if (getRequestHeader(event, 'authorization')) return true
  const cookie = getRequestHeader(event, 'cookie') || ''
  if (/session=/i.test(cookie)) return true
  if (getRequestHeader(event, 'x-user-id')) return true
  return false
}
