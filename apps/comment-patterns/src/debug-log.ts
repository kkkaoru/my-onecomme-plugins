// Runs with bun.
// デバッグ用のリングバッファ。プラグインのメモリに直近のログだけを保持する。
export interface DebugLogEntry {
  readonly time: string
  readonly level: 'info' | 'error'
  readonly event: string
  readonly message: string
  readonly data: unknown
}

export interface DebugLog {
  readonly add: (entry: DebugLogEntry) => void
  readonly list: () => readonly DebugLogEntry[]
  readonly clear: () => void
}

export const createLogBuffer = (limit: number): DebugLog => {
  const entries: DebugLogEntry[] = []
  return {
    add: (entry) => {
      entries.push(entry)
      if (entries.length > limit) {
        entries.splice(0, entries.length - limit)
      }
    },
    clear: () => {
      entries.length = 0
    },
    list: () => [...entries],
  }
}
