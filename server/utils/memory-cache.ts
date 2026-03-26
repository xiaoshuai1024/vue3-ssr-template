const DEFAULT_MAX = 200

export class MemoryCache<T> {
  private readonly map = new Map<string, { value: T; at: number }>()
  constructor(
    private readonly maxEntries = DEFAULT_MAX,
    private readonly ttlMs = 1000 * 60 * 30,
  ) {}

  get(key: string): T | undefined {
    if (!key) return undefined
    const row = this.map.get(key)
    if (!row) return undefined
    if (Date.now() - row.at > this.ttlMs) {
      this.map.delete(key)
      return undefined
    }
    return row.value
  }

  set(key: string, value: T): void {
    if (!key) return
    if (this.map.size >= this.maxEntries) {
      const first = this.map.keys().next().value as string | undefined
      if (first) this.map.delete(first)
    }
    this.map.set(key, { value, at: Date.now() })
  }
}
