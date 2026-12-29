// Runs with bun.
import { afterEach, expect, test, vi } from 'vitest'

import { createAutoMode } from './auto-mode'
import type { AutoMode } from './auto-mode'

afterEach(() => {
  vi.useRealTimers()
})

interface Overrides {
  readonly getPatternIds?: () => readonly string[]
  readonly intervalMs?: number
  readonly log?: (message: string, data: unknown) => void
  readonly onSendNext?: (id: string) => Promise<unknown>
  readonly random?: () => number
  readonly spacingRandom?: () => number
}

interface CreateResult {
  readonly auto: AutoMode
  readonly logs: string[]
  readonly sent: string[]
}

const sequenceRandom =
  (values: number[]): (() => number) =>
  (): number =>
    values.shift() ?? 0

const create = (overrides: Overrides = {}): CreateResult => {
  const sent: string[] = []
  const logs: string[] = []
  const options = {
    getPatternIds: (): readonly string[] => ['a', 'b', 'c'],
    intervalMs: 1000,
    log: (message: string): void => {
      logs.push(message)
    },
    onSendNext: (id: string): Promise<unknown> => {
      sent.push(id)
      return Promise.resolve(null)
    },
    random: (): number => 0,
    spacingRandom: (): number => 0,
    ...overrides,
  }
  return { auto: createAutoMode(options), logs, sent }
}

test('starts disabled and waits for the first offset', async () => {
  expect.hasAssertions()
  vi.useFakeTimers()
  const { auto, logs, sent } = create()
  expect(auto.isEnabled()).toBe(false)
  await auto.setEnabled(true)
  expect(auto.isEnabled()).toBe(true)
  expect(logs).toStrictEqual(['auto mode enabled'])
  await vi.advanceTimersByTimeAsync(499)
  expect(sent).toStrictEqual([])
  await vi.advanceTimersByTimeAsync(1)
  expect(sent).toStrictEqual(['b'])
})

test('uses Math.random when random functions are not provided', async () => {
  expect.hasAssertions()
  vi.useFakeTimers()
  const sent: string[] = []
  const logs: string[] = []
  const auto = createAutoMode({
    getPatternIds: (): readonly string[] => ['only'],
    intervalMs: 1000,
    log: (message: string): void => {
      logs.push(message)
    },
    onSendNext: (id: string): Promise<unknown> => {
      sent.push(id)
      return Promise.resolve(null)
    },
  })
  await auto.setEnabled(true)
  await vi.advanceTimersByTimeAsync(1500)
  expect(sent.length).toBeGreaterThan(0)
  expect(sent.every((id) => id === 'only')).toBe(true)
  expect(logs[0]).toBe('auto mode enabled')
})

test('does not repeat a variety until all varieties are used', async () => {
  expect.hasAssertions()
  vi.useFakeTimers()
  const { auto, sent } = create()
  await auto.setEnabled(true)
  await vi.advanceTimersByTimeAsync(500)
  await vi.advanceTimersByTimeAsync(500)
  await vi.advanceTimersByTimeAsync(500)
  await vi.advanceTimersByTimeAsync(500)
  await vi.advanceTimersByTimeAsync(500)
  await vi.advanceTimersByTimeAsync(500)
  expect(sent).toStrictEqual(['b', 'c', 'a', 'b', 'c', 'a'])
})

test('sends 1 to 3 comments per variety', async () => {
  expect.hasAssertions()
  vi.useFakeTimers()
  const values = [0, 0.4, 0.9]
  const { auto, sent } = create({
    getPatternIds: (): readonly string[] => ['a'],
    random: sequenceRandom(values),
  })
  await auto.setEnabled(true)
  await vi.advanceTimersByTimeAsync(500)
  await vi.advanceTimersByTimeAsync(500)
  await vi.advanceTimersByTimeAsync(500)
  await vi.advanceTimersByTimeAsync(500)
  await vi.advanceTimersByTimeAsync(500)
  await vi.advanceTimersByTimeAsync(500)
  expect(sent).toStrictEqual(['a', 'a', 'a', 'a', 'a', 'a'])
  expect(values).toStrictEqual([])
  await vi.advanceTimersByTimeAsync(500)
  expect(sent).toHaveLength(7)
})

test('varies the spacing randomly in milliseconds', async () => {
  expect.hasAssertions()
  vi.useFakeTimers()
  const spacingValues = [0, 0.5, 0.9]
  const { auto, sent } = create({
    getPatternIds: (): readonly string[] => ['a'],
    spacingRandom: sequenceRandom(spacingValues),
  })
  await auto.setEnabled(true)
  await vi.advanceTimersByTimeAsync(499)
  expect(sent).toStrictEqual([])
  await vi.advanceTimersByTimeAsync(1)
  expect(sent).toStrictEqual(['a'])
  await vi.advanceTimersByTimeAsync(999)
  await vi.advanceTimersByTimeAsync(1)
  expect(sent).toStrictEqual(['a', 'a'])
  await vi.advanceTimersByTimeAsync(1399)
  expect(sent).toStrictEqual(['a', 'a'])
  await vi.advanceTimersByTimeAsync(1)
  expect([sent, spacingValues]).toStrictEqual([['a', 'a', 'a'], []])
})

test('ignores enabling twice and keeps one timer', async () => {
  expect.hasAssertions()
  vi.useFakeTimers()
  const { auto, sent } = create()
  await auto.setEnabled(true)
  await auto.setEnabled(true)
  await vi.advanceTimersByTimeAsync(500)
  expect(sent).toStrictEqual(['b'])
})

test('stops rotating when disabled and resets the deck', async () => {
  expect.hasAssertions()
  vi.useFakeTimers()
  const { auto, logs, sent } = create()
  await auto.setEnabled(true)
  await auto.setEnabled(false)
  await auto.setEnabled(false)
  await vi.advanceTimersByTimeAsync(1000)
  expect(auto.isEnabled()).toBe(false)
  expect(sent).toStrictEqual([])
  expect(logs).toStrictEqual(['auto mode enabled', 'auto mode disabled'])
})

test('skips the tick while a send is still running', async () => {
  expect.hasAssertions()
  vi.useFakeTimers()
  const pending = Promise.withResolvers<unknown>()
  const { auto, sent } = create({
    onSendNext: (id: string): Promise<unknown> => {
      sent.push(id)
      return pending.promise
    },
  })
  await auto.setEnabled(true)
  await vi.advanceTimersByTimeAsync(500)
  await vi.advanceTimersByTimeAsync(500)
  expect(sent).toStrictEqual(['b'])
  pending.resolve(null)
  await vi.advanceTimersByTimeAsync(0)
  await vi.advanceTimersByTimeAsync(500)
  expect(sent).toStrictEqual(['b', 'c'])
})

test('stops rescheduling when disabled during a send', async () => {
  expect.hasAssertions()
  vi.useFakeTimers()
  const pending = Promise.withResolvers<unknown>()
  const { auto, logs, sent } = create({
    onSendNext: (id: string): Promise<unknown> => {
      sent.push(id)
      return pending.promise
    },
  })
  await auto.setEnabled(true)
  await vi.advanceTimersByTimeAsync(500)
  await auto.setEnabled(false)
  pending.resolve(null)
  await vi.advanceTimersByTimeAsync(1000)
  expect(sent).toStrictEqual(['b'])
  expect(logs).toStrictEqual(['auto mode enabled', 'auto mode disabled'])
})

test('logs failures from send next', async () => {
  expect.hasAssertions()
  vi.useFakeTimers()
  const { auto, logs } = create({
    onSendNext: (): Promise<never> => Promise.reject(new Error('next failed')),
  })
  await auto.setEnabled(true)
  await vi.advanceTimersByTimeAsync(500)
  expect(logs).toStrictEqual(['auto mode enabled', 'auto send failed: Error: next failed'])
})

test('updates the interval and restarts an active timer', async () => {
  expect.hasAssertions()
  vi.useFakeTimers()
  const { auto, sent } = create()
  await auto.setEnabled(true)
  auto.setIntervalMs(2000)
  auto.setIntervalMs(2000)
  await vi.advanceTimersByTimeAsync(1000)
  expect(sent).toStrictEqual(['b'])
})

test('updates the interval while disabled', async () => {
  expect.hasAssertions()
  vi.useFakeTimers()
  const { auto, sent } = create()
  auto.setIntervalMs(2000)
  await auto.setEnabled(true)
  await vi.advanceTimersByTimeAsync(1000)
  expect(sent).toStrictEqual(['b'])
})

test('handles an empty pattern list, reset, stop and disable', async () => {
  expect.hasAssertions()
  vi.useFakeTimers()
  const { auto, sent } = create({ getPatternIds: (): readonly string[] => [] })
  auto.stop()
  await auto.setEnabled(true)
  await vi.advanceTimersByTimeAsync(500)
  auto.reset()
  await auto.setEnabled(false)
  expect(sent).toStrictEqual([])
  expect(auto.isEnabled()).toBe(false)
})

test('stops an active timer', async () => {
  expect.hasAssertions()
  vi.useFakeTimers()
  const { auto, sent } = create()
  await auto.setEnabled(true)
  auto.stop()
  await vi.advanceTimersByTimeAsync(1000)
  expect(sent).toStrictEqual([])
  expect(auto.isEnabled()).toBe(false)
})
