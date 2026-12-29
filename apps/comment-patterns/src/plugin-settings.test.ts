// Runs with bun.
import { expect, test } from 'vitest'

import type { AutoMode } from './auto-mode'
import {
  intervalMsFor,
  readCommentsPerSecond,
  readPlatform,
  saveAutoMode,
  savePlatform,
  saveService,
} from './plugin-settings'
import type { SettingsState } from './plugin-settings'

interface TestStore {
  readonly get: (key: string) => unknown
  readonly set: (key: string, value: unknown) => void
  readonly values: Map<string, unknown>
}

const createStore = (): TestStore => {
  const values = new Map<string, unknown>()
  return {
    get: (key: string): unknown => values.get(key),
    set: (key: string, value: unknown): void => {
      values.set(key, value)
    },
    values,
  }
}

const createState = (): SettingsState => ({
  commentsPerSecond: 5,
  platform: 'youtube',
  serviceId: '',
  store: createStore(),
})

const createAutoMode = (): AutoMode & { interval: number; enabled: boolean } => {
  const state = { enabled: false, interval: 0 }
  return {
    get enabled() {
      return state.enabled
    },
    get interval() {
      return state.interval
    },
    isEnabled: () => state.enabled,
    reset: (): void => {
      state.enabled = false
    },
    setEnabled: (enabled: boolean): Promise<void> => {
      state.enabled = enabled
      return Promise.resolve()
    },
    setIntervalMs: (intervalMs: number): void => {
      state.interval = intervalMs
    },
    stop: (): void => {
      state.enabled = false
    },
  }
}

test('reads comments per second with clamping and fallback', () => {
  expect.hasAssertions()
  expect([
    readCommentsPerSecond(5, 5),
    readCommentsPerSecond(2.6, 5),
    readCommentsPerSecond(0, 5),
    readCommentsPerSecond(99, 5),
    readCommentsPerSecond('x', 5),
    readCommentsPerSecond(Number.NaN, 5),
  ]).toStrictEqual([5, 3, 1, 20, 5, 5])
})

test('computes the interval in milliseconds', () => {
  expect.hasAssertions()
  expect([intervalMsFor(5), intervalMsFor(3), intervalMsFor(20)]).toStrictEqual([200, 333, 50])
})

test('reads a platform with a fallback', () => {
  expect.hasAssertions()
  expect([
    readPlatform('twitch'),
    readPlatform('unknown'),
    readPlatform(null),
    readPlatform('bilibili', 'youtube'),
  ]).toStrictEqual(['twitch', 'youtube', 'youtube', 'bilibili'])
})

test('saves a service and rejects an empty one', () => {
  expect.hasAssertions()
  const state = createState()
  const logs: string[] = []
  const log = (level: string, event: string, message: string): void => {
    logs.push(`${level}:${event}:${message}`)
  }
  const rejected = saveService(state, { serviceId: '' }, log)
  const saved = saveService(state, { serviceId: 'service-1' }, log)
  expect(rejected.code).toBe(400)
  expect(saved.response).toStrictEqual({ ok: true, serviceId: 'service-1' })
  expect(state.serviceId).toBe('service-1')
  expect(logs).toStrictEqual(['info:service:service-1'])
})

test('saves a platform and rejects an invalid one', () => {
  expect.hasAssertions()
  const state = createState()
  const logs: string[] = []
  const log = (level: string, event: string, message: string): void => {
    logs.push(`${level}:${event}:${message}`)
  }
  const rejected = savePlatform(state, { platform: 'nope' }, log)
  const saved = savePlatform(state, { platform: 'twitch' }, log)
  expect(rejected.code).toBe(400)
  expect(saved.response).toStrictEqual({ ok: true, platform: 'twitch' })
  expect(state.platform).toBe('twitch')
  expect(logs).toStrictEqual(['info:platform:twitch'])
})

test('saves auto mode rate and toggles it when enabled is given', async () => {
  expect.hasAssertions()
  const state = createState()
  const autoMode = createAutoMode()
  const rate = await saveAutoMode(state, autoMode, { commentsPerSecond: 10 })
  const enabled = await saveAutoMode(state, autoMode, { enabled: true })
  expect(rate.response).toStrictEqual({
    autoMode: false,
    commentsPerSecond: 10,
    intervalMs: 100,
  })
  expect(enabled.response).toStrictEqual({
    autoMode: true,
    commentsPerSecond: 10,
    intervalMs: 100,
  })
  expect([autoMode.interval, autoMode.enabled]).toStrictEqual([100, true])
})
