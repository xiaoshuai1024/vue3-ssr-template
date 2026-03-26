import {
  buildDegradationKey,
  getDeviceType,
  getLang,
  isUserRelatedRequest,
} from '../utils/degradation-key'
import { apiResponseCache } from '../utils/degradation-cache'
import { CircuitBreaker } from '../utils/circuit-breaker'
import { SingleFlight } from '../utils/singleflight'

/**
 * Demo: proxy upstream (httpbin by default). On failure, return last successful body.
 * Sets `X-Degraded: true` when serving stale. User-related requests skip cache.
 */
const upstreamBreaker = new CircuitBreaker(3, 2_000, 30_000)
const upstreamSingleFlight = new SingleFlight<unknown>()

export default defineEventHandler(async (event) => {
  if (isUserRelatedRequest(event)) {
    setResponseHeader(event, 'cache-control', 'no-store')
    return { ok: false, reason: 'user-related requests are not cached' }
  }

  const config = useRuntimeConfig(event)
  const query = getQuery(event)
  const upstreamPath = String(query.upstream || '/get')
  const fail = query.fail === '1' || query.fail === 'true'
  const base = config.upstreamBase.replace(/\/$/, '')
  const url = `${base}${upstreamPath}`

  const scope = `${getLang(event)}::${getDeviceType(event)}`
  const key = `api::${scope}::${url}`

  if (fail) {
    const stale = apiResponseCache.get(key)
    if (stale) {
      setResponseHeader(event, 'X-Degraded', 'true')
      setResponseHeader(event, 'content-type', 'application/json')
      return JSON.parse(stale) as unknown
    }
    throw createError({ statusCode: 502, statusMessage: 'Upstream failed and no stale cache' })
  }

  try {
    if (!upstreamBreaker.canAttempt(url)) {
      const stale = apiResponseCache.get(key)
      if (stale) {
        setResponseHeader(event, 'X-Degraded', 'true')
        return JSON.parse(stale) as unknown
      }
      throw createError({ statusCode: 503, statusMessage: 'Upstream circuit open' })
    }

    const data = await upstreamSingleFlight.do(url, async () => {
      const res = await $fetch.raw(url, { timeout: 8000 })
      const text = typeof res._data === 'string' ? res._data : JSON.stringify(res._data)
      apiResponseCache.set(key, text)
      upstreamBreaker.onSuccess(url)
      return res._data as unknown
    })

    return data
  } catch {
    upstreamBreaker.onFailure(url)
    const stale = apiResponseCache.get(key)
    if (stale) {
      setResponseHeader(event, 'X-Degraded', 'true')
      return JSON.parse(stale) as unknown
    }
    throw createError({ statusCode: 502, statusMessage: 'Upstream unavailable' })
  }
})
