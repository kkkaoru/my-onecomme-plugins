// Runs with bun.
export interface OneCommeStore {
  readonly get: (key: string) => unknown
  readonly set: (key: string, value: unknown) => void
}

export interface PluginRequest {
  readonly body?: unknown
  readonly method: string
  readonly params?: Readonly<Record<string, string>>
  readonly url: string
}

export interface PluginResponse {
  readonly code: number
  readonly response: unknown
}

export interface PluginContext {
  readonly store: OneCommeStore
}

export interface SendResult {
  readonly error?: string
  readonly id: string
  readonly ok: boolean
  readonly response?: unknown
  readonly status?: number
}
