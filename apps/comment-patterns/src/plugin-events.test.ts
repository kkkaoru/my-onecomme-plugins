// Runs with bun.
import { expect, test } from 'vitest'

import { onCommentsEvent } from './plugin-events'

test('counts and logs received comments', () => {
  expect.hasAssertions()
  const state = { receivedCount: 0 }
  const logs: string[] = []
  const payload = { comments: [{ data: { comment: 'こんばんは', name: 'みなと' } }] }
  onCommentsEvent('comments', payload, state, (message) => {
    logs.push(message)
  })
  expect(state.receivedCount).toBe(1)
  expect(logs).toStrictEqual(['みなと: こんばんは'])
})

test('accepts array payloads and ignores other events', () => {
  expect.hasAssertions()
  const state = { receivedCount: 0 }
  const logs: string[] = []
  const log = (message: string): void => {
    logs.push(message)
  }
  onCommentsEvent('meta', ['ignored'], state, log)
  onCommentsEvent('comments', [{ data: { comment: 'hi', name: 'a' } }], state, log)
  expect([state.receivedCount, logs]).toStrictEqual([1, ['a: hi']])
})

test('handles empty and malformed payloads', () => {
  expect.hasAssertions()
  const state = { receivedCount: 0 }
  const logs: string[] = []
  const log = (message: string): void => {
    logs.push(message)
  }
  onCommentsEvent('comments', { comments: 'x' }, state, log)
  onCommentsEvent('comments', null, state, log)
  expect([state.receivedCount, logs]).toStrictEqual([0, []])
})
