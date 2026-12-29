// Runs with bun.
// 自動モード: ランダムな ms 間隔でパターンを送る。
// 全種類を使い切るまでシャッフル順で巡回し、1種類につき1〜3件を連続送信する。
import { nextVarietyId, resetDeck } from './auto-mode-deck'
import type { AutoDeckState } from './auto-mode-deck'

export interface AutoModeOptions {
  readonly getPatternIds: () => readonly string[]
  readonly intervalMs: number
  readonly log: (message: string, data: unknown) => void
  readonly onSendNext: (id: string) => Promise<unknown>
  readonly random?: () => number
  readonly spacingRandom?: () => number
}

export interface AutoMode {
  readonly isEnabled: () => boolean
  readonly reset: () => void
  readonly setEnabled: (enabled: boolean) => Promise<void>
  readonly setIntervalMs: (intervalMs: number) => void
  readonly stop: () => void
}

interface AutoState extends AutoDeckState {
  enabled: boolean
  intervalMs: number
  random: () => number
  spacingRandom: () => number
  timer: ReturnType<typeof setTimeout> | null
}

const MIN_SPACING_FACTOR = 0.5

const normalizeInterval = (intervalMs: number): number => Math.max(1, Math.round(intervalMs))

const clearTimer = (state: AutoState): void => {
  if (state.timer !== null) {
    clearTimeout(state.timer)
    state.timer = null
  }
}

const tick = async (options: AutoModeOptions, state: AutoState): Promise<void> => {
  const id = nextVarietyId(options.getPatternIds(), state, state.random)
  if (id === undefined) {
    return
  }
  try {
    await options.onSendNext(id)
  } catch (error) {
    options.log(`auto send failed: ${String(error)}`, null)
  }
}

const scheduleNext = (options: AutoModeOptions, state: AutoState): void => {
  const delay = Math.max(
    1,
    Math.round(state.intervalMs * (MIN_SPACING_FACTOR + state.spacingRandom())),
  )
  state.timer = setTimeout(() => {
    state.timer = null
    void (async (): Promise<void> => {
      await tick(options, state)
      if (state.enabled) {
        scheduleNext(options, state)
      }
    })()
  }, delay)
}

const setEnabled = (
  options: AutoModeOptions,
  state: AutoState,
  enabled: boolean,
): Promise<void> => {
  if (state.enabled === enabled) {
    return Promise.resolve()
  }
  state.enabled = enabled
  if (!enabled) {
    clearTimer(state)
    resetDeck(state)
    options.log('auto mode disabled', null)
    return Promise.resolve()
  }
  options.log('auto mode enabled', null)
  scheduleNext(options, state)
  return Promise.resolve()
}

const updateInterval = (options: AutoModeOptions, state: AutoState, intervalMs: number): void => {
  const next = normalizeInterval(intervalMs)
  if (state.intervalMs === next) {
    return
  }
  state.intervalMs = next
  if (state.timer !== null) {
    clearTimer(state)
    scheduleNext(options, state)
  }
}

export const createAutoMode = (options: AutoModeOptions): AutoMode => {
  const random = options.random ?? Math.random
  const spacingRandom = options.spacingRandom ?? random
  const state: AutoState = {
    current: null,
    deck: [],
    enabled: false,
    intervalMs: normalizeInterval(options.intervalMs),
    random,
    spacingRandom,
    timer: null,
  }
  return {
    isEnabled: () => state.enabled,
    reset: () => resetDeck(state),
    setEnabled: (enabled) => setEnabled(options, state, enabled),
    setIntervalMs: (intervalMs) => {
      updateInterval(options, state, intervalMs)
    },
    stop: () => {
      clearTimer(state)
      state.enabled = false
    },
  }
}
