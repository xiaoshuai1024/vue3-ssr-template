/** Normalize URL for cache key: drop `degraded` flag from query. */
export function normalizePathname(url: URL): string {
  const u = new URL(url.toString())
  u.searchParams.delete('degraded')
  return `${u.pathname}${u.search}`
}
