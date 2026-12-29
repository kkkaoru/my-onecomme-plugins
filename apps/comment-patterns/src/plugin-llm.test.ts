// Runs with bun.
import { afterEach, expect, test, vi } from 'vitest'

import { nextVariant, createVariantState } from './comment-variants'
import { DEFAULT_LLM_ENDPOINT } from './plugin-constants'
import { createLlmController } from './plugin-llm'
import type { OneCommeStore } from './plugin-types'

afterEach(() => {
  vi.useRealTimers()
})

const sequenceTexts =
  (values: string[]): (() => Promise<string | null>) =>
  (): Promise<string | null> =>
    Promise.resolve(values.shift() ?? null)

const noopLog = (
  _level: 'info' | 'error',
  _event: string,
  message: string,
  _data: unknown,
): void => {
  void message
}

const createStore = (
  values: Record<string, unknown> = {},
): OneCommeStore & {
  readonly data: Map<string, unknown>
} => {
  const data = new Map(Object.entries(values))
  return {
    data,
    get: (key) => data.get(key),
    set: (key, value) => {
      data.set(key, value)
    },
  }
}

test('starts disabled and exposes the default endpoint', () => {
  expect.hasAssertions()
  const logs: string[] = []
  const llm = createLlmController({
    log: (_level, _event, message) => {
      logs.push(message)
    },
  })
  const store = createStore()
  llm.init(store)
  expect(llm.state()).toStrictEqual({
    llmEnabled: false,
    llmEndpoint: DEFAULT_LLM_ENDPOINT,
    llmPoolSize: 0,
  })
  expect(llm.take()).toBeUndefined()
})

test('fills a pool while enabled and feeds generated texts', async () => {
  expect.hasAssertions()
  vi.useFakeTimers()
  const generated = ['生成されたコメント', 'もう一つのコメント']
  const llm = createLlmController({
    generate: sequenceTexts(generated),
    intervalMs: 100,
    log: noopLog,
  })
  const store = createStore()
  llm.init(store)
  const response = llm.save({ enabled: true })
  expect(response.response).toStrictEqual({
    llmEnabled: true,
    llmEndpoint: DEFAULT_LLM_ENDPOINT,
    llmPoolSize: 0,
  })
  await vi.advanceTimersByTimeAsync(0)
  await vi.advanceTimersByTimeAsync(100)
  expect(llm.state().llmPoolSize).toBe(2)
  const state = createVariantState()
  state.lastText = 'こんばんは！'
  const comment = nextVariant(
    {
      comment: 'こんばんは！',
      displayName: 'みなと',
      id: 'p',
      name: 'みなと',
      profileImage: 'icon',
      userId: 'u',
    },
    state,
  )
  expect(comment.comment).toBe('生成されたコメント')
  expect(store.data.get('llmEnabled')).toBe(true)
  llm.destroy()
})

test('persists the endpoint and ignores empty or non-string values', () => {
  expect.hasAssertions()
  const llm = createLlmController({ log: noopLog })
  const store = createStore({ llmEndpoint: 'http://127.0.0.1:9999' })
  llm.init(store)
  expect(llm.state().llmEndpoint).toBe('http://127.0.0.1:9999')
  const saved = llm.save({ enabled: false, llmEndpoint: 'http://localhost:1234' })
  expect(saved.response).toStrictEqual({
    llmEnabled: false,
    llmEndpoint: 'http://localhost:1234',
    llmPoolSize: 0,
  })
  const ignored = llm.save({ llmEndpoint: '' })
  expect(ignored.response).toStrictEqual({
    llmEnabled: false,
    llmEndpoint: 'http://localhost:1234',
    llmPoolSize: 0,
  })
  llm.save({ llmEndpoint: 123 })
  expect(llm.state().llmEndpoint).toBe('http://localhost:1234')
  llm.destroy()
})

test('stops filling when disabled and logs generation failures', async () => {
  expect.hasAssertions()
  vi.useFakeTimers()
  const logs: string[] = []
  const llm = createLlmController({
    generate: () => Promise.reject(new Error('offline')),
    intervalMs: 100,
    log: (_level, _event, message) => {
      logs.push(message)
    },
  })
  llm.init(createStore())
  llm.save({ enabled: true })
  await vi.advanceTimersByTimeAsync(0)
  expect(logs).toStrictEqual(['enabled', 'generation failed: Error: offline'])
  llm.save({ enabled: false })
  expect(logs).toStrictEqual(['enabled', 'generation failed: Error: offline', 'disabled'])
  llm.destroy()
})

test('restores enabled state and stops on destroy', async () => {
  expect.hasAssertions()
  vi.useFakeTimers()
  let calls = 0
  const llm = createLlmController({
    generate: () => {
      calls += 1
      return Promise.resolve('こんにちは！')
    },
    intervalMs: 100,
    log: noopLog,
  })
  const store = createStore({ llmEnabled: true })
  llm.init(store)
  await vi.advanceTimersByTimeAsync(0)
  expect(calls).toBe(1)
  llm.destroy()
  await vi.advanceTimersByTimeAsync(500)
  expect(calls).toBe(1)
  expect(llm.state().llmEnabled).toBe(false)
})

test('does not overlap refills and stops at the pool size', async () => {
  expect.hasAssertions()
  vi.useFakeTimers()
  const pending = Promise.withResolvers<string | null>()
  let calls = 0
  const llm = createLlmController({
    generate: () => {
      calls += 1
      return pending.promise
    },
    intervalMs: 100,
    log: noopLog,
    maxSize: 1,
  })
  llm.init(createStore())
  llm.save({ enabled: true })
  await vi.advanceTimersByTimeAsync(0)
  await vi.advanceTimersByTimeAsync(100)
  expect(calls).toBe(1)
  pending.resolve('こんにちは！')
  await vi.advanceTimersByTimeAsync(0)
  await vi.advanceTimersByTimeAsync(100)
  expect(llm.state().llmPoolSize).toBe(1)
  llm.destroy()
  llm.save({ enabled: false })
  expect(llm.state().llmEnabled).toBe(false)
})

test('ignores empty endpoint values on init', () => {
  expect.hasAssertions()
  const llm = createLlmController({ log: noopLog })
  llm.init(createStore({ llmEndpoint: '' }))
  expect(llm.state().llmEndpoint).toBe(DEFAULT_LLM_ENDPOINT)
  llm.destroy()
  llm.init(createStore({ llmEndpoint: 123 }))
  expect(llm.state().llmEndpoint).toBe(DEFAULT_LLM_ENDPOINT)
  llm.destroy()
})

test('skips empty generated text and uses the provider only when enabled', async () => {
  expect.hasAssertions()
  vi.useFakeTimers()
  const llm = createLlmController({
    generate: () => Promise.resolve(''),
    intervalMs: 100,
    log: noopLog,
  })
  llm.init(createStore())
  llm.save({ enabled: true })
  await vi.advanceTimersByTimeAsync(0)
  expect(llm.state().llmPoolSize).toBe(0)
  llm.save({ enabled: false })
  const variant = createVariantState()
  variant.lastText = 'こんばんは！'
  const comment = nextVariant(
    {
      comment: 'こんばんは！',
      displayName: 'みなと',
      id: 'p',
      name: 'みなと',
      profileImage: 'icon',
      userId: 'u',
    },
    variant,
  )
  expect(comment.comment).not.toBe('こんばんは！')
  llm.destroy()
})

test('falls back to the local generator when no generate function is given', async () => {
  expect.hasAssertions()
  vi.useFakeTimers()
  vi.stubGlobal('fetch', () =>
    Promise.resolve(Response.json({ choices: [{ message: { content: 'こんにちは！' } }] })),
  )
  const llm = createLlmController({ intervalMs: 100, log: noopLog })
  llm.init(createStore())
  llm.save({ enabled: true })
  await vi.advanceTimersByTimeAsync(0)
  expect(llm.state().llmPoolSize).toBe(1)
  llm.destroy()
  vi.unstubAllGlobals()
})
