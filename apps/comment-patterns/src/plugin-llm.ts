// Runs with bun.
// 任意のローカル LLM テキスト生成。既定では無効。
import { setVariantTextProvider } from './comment-variants'
import { generateCommentText } from './llm-comments'
import { DEFAULT_LLM_ENDPOINT, LLM_POOL_SIZE, LLM_REFRESH_MS, STATUS_OK } from './plugin-constants'
import type { OneCommeStore, PluginResponse } from './plugin-types'

type Log = (level: 'info' | 'error', event: string, message: string, data: unknown) => void

export interface LlmControllerOptions {
  readonly generate?: (endpoint: string) => Promise<string | null>
  readonly intervalMs?: number
  readonly log: Log
  readonly maxSize?: number
}

export interface LlmState {
  readonly llmEnabled: boolean
  readonly llmEndpoint: string
  readonly llmPoolSize: number
}

export interface LlmController {
  readonly destroy: () => void
  readonly init: (store: OneCommeStore) => void
  readonly save: (body: Record<string, unknown>) => PluginResponse
  readonly state: () => LlmState
  readonly take: () => string | undefined
}

interface InternalState {
  busy: boolean
  enabled: boolean
  endpoint: string
  pool: string[]
  store: OneCommeStore | null
  timer: ReturnType<typeof setInterval> | null
}

interface Runtime {
  readonly generate: (endpoint: string) => Promise<string | null>
  readonly intervalMs: number
  readonly log: Log
  readonly maxSize: number
}

const stateOf = (state: InternalState): LlmState => ({
  llmEnabled: state.enabled,
  llmEndpoint: state.endpoint,
  llmPoolSize: state.pool.length,
})

const refill = async (runtime: Runtime, state: InternalState): Promise<void> => {
  if (state.busy || !state.enabled || state.pool.length >= runtime.maxSize) {
    return
  }
  state.busy = true
  try {
    const text = await runtime.generate(state.endpoint)
    if (text !== null && text !== '') {
      state.pool.push(text)
    }
  } catch (error) {
    runtime.log('error', 'llm', `generation failed: ${String(error)}`, null)
  } finally {
    state.busy = false
  }
}

const stopTimer = (state: InternalState): void => {
  if (state.timer !== null) {
    clearInterval(state.timer)
    state.timer = null
  }
}

const startTimer = (runtime: Runtime, state: InternalState): void => {
  state.timer = setInterval(() => {
    void refill(runtime, state)
  }, runtime.intervalMs)
  void refill(runtime, state)
}

const setEnabled = (runtime: Runtime, state: InternalState, enabled: boolean): void => {
  state.enabled = enabled
  if (!enabled) {
    stopTimer(state)
    state.pool = []
    runtime.log('info', 'llm', 'disabled', null)
    return
  }
  runtime.log('info', 'llm', 'enabled', null)
  startTimer(runtime, state)
}

const initController = (runtime: Runtime, state: InternalState, store: OneCommeStore): void => {
  state.store = store
  state.enabled = store.get('llmEnabled') === true
  const endpoint = store.get('llmEndpoint')
  if (typeof endpoint === 'string' && endpoint !== '') {
    state.endpoint = endpoint
  }
  setVariantTextProvider(() => (state.enabled ? state.pool.shift() : undefined))
  if (state.enabled) {
    startTimer(runtime, state)
  }
}

const saveController = (
  runtime: Runtime,
  state: InternalState,
  body: Record<string, unknown>,
): PluginResponse => {
  const enabledValue = body['enabled']
  const enabled = typeof enabledValue === 'boolean' ? enabledValue : state.enabled
  const endpointValue = body['llmEndpoint']
  const endpoint =
    typeof endpointValue === 'string' && endpointValue !== '' ? endpointValue : state.endpoint
  state.store?.set('llmEnabled', enabled)
  state.store?.set('llmEndpoint', endpoint)
  state.endpoint = endpoint
  if (enabled !== state.enabled) {
    setEnabled(runtime, state, enabled)
  }
  return { code: STATUS_OK, response: stateOf(state) }
}

export const createLlmController = (options: LlmControllerOptions): LlmController => {
  const runtime: Runtime = {
    generate:
      options.generate ??
      ((endpoint: string): Promise<string | null> => generateCommentText(endpoint)),
    intervalMs: options.intervalMs ?? LLM_REFRESH_MS,
    log: options.log,
    maxSize: options.maxSize ?? LLM_POOL_SIZE,
  }
  const state: InternalState = {
    busy: false,
    enabled: false,
    endpoint: DEFAULT_LLM_ENDPOINT,
    pool: [],
    store: null,
    timer: null,
  }
  return {
    destroy: (): void => {
      stopTimer(state)
      setVariantTextProvider(null)
      state.store = null
      state.enabled = false
      state.pool = []
    },
    init: (store): void => {
      initController(runtime, state, store)
    },
    save: (body): PluginResponse => saveController(runtime, state, body),
    state: () => stateOf(state),
    take: () => state.pool.shift(),
  }
}
