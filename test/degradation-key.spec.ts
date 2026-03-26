import { describe, expect, it } from 'vitest'
import { normalizePathname } from '../server/utils/normalize-url'

describe('normalizePathname', () => {
  it('strips degraded query', () => {
    const u = new URL('http://x/en/foo?degraded=true&x=1')
    expect(normalizePathname(u)).toBe('/en/foo?x=1')
  })
})
