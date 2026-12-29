// Runs with bun.
import { expect, test } from 'vitest'

import { createLogBuffer } from './debug-log'
import type { DebugLogEntry } from './debug-log'

const entry = (message: string): DebugLogEntry => ({
  data: null,
  event: 'test',
  level: 'info',
  message,
  time: '2026-01-01T00:00:00.000Z',
})

test('adds and lists entries in order', () => {
  expect.hasAssertions()
  const log = createLogBuffer(3)
  log.add(entry('a'))
  log.add(entry('b'))
  expect(log.list().map((item) => item.message)).toStrictEqual(['a', 'b'])
})

test('keeps only the latest entries up to the limit', () => {
  expect.hasAssertions()
  const log = createLogBuffer(2)
  log.add(entry('a'))
  log.add(entry('b'))
  log.add(entry('c'))
  expect(log.list().map((item) => item.message)).toStrictEqual(['b', 'c'])
})

test('returns a copy and clears', () => {
  expect.hasAssertions()
  const log = createLogBuffer(2)
  log.add(entry('a'))
  const listed = log.list()
  log.clear()
  expect([listed.length, log.list().length]).toStrictEqual([1, 0])
})
