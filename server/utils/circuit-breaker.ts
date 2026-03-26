export type CircuitBreakerState = 'closed' | 'open'

type Row = {
  state: CircuitBreakerState
  failures: number
  openUntil: number
}

export class CircuitBreaker {
  private readonly map = new Map<string, Row>()

  constructor(
    private readonly failureThreshold = 3,
    private readonly baseOpenMs = 2_000,
    private readonly maxOpenMs = 30_000,
  ) {}

  canAttempt(key: string): boolean {
    const row = this.map.get(key)
    if (!row) return true
    if (row.state === 'closed') return true
    if (Date.now() >= row.openUntil) {
      row.state = 'closed'
      row.openUntil = 0
      return true
    }
    return false
  }

  onSuccess(key: string) {
    this.map.delete(key)
  }

  onFailure(key: string) {
    const row =
      this.map.get(key) ??
      ({
        state: 'closed',
        failures: 0,
        openUntil: 0,
      } satisfies Row)

    row.failures += 1

    if (row.failures >= this.failureThreshold) {
      const exp = Math.min(row.failures - this.failureThreshold, 10)
      const openMs = Math.min(this.baseOpenMs * 2 ** exp, this.maxOpenMs)
      row.state = 'open'
      row.openUntil = Date.now() + openMs
    }

    this.map.set(key, row)
  }
}

