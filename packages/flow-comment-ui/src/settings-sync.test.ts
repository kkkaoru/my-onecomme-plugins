import { sanitizeConfig } from '@my-onecomme-plugins/flow-comment-core/settings'
// @vitest-environment happy-dom
// Runs with bun.
import { afterEach, expect, test, vi } from 'vitest'

import { publishSettings, subscribeSettings } from './settings-sync'

const noop = (): boolean => false

class FakeBroadcastChannel {
  public static readonly instances: FakeBroadcastChannel[] = []
  public readonly listeners: ((event: MessageEvent<unknown>) => void)[] = []
  public readonly posted: unknown[] = []
  public closed = false
  public name: string
  public constructor(name: string) {
    this.name = name
    FakeBroadcastChannel.instances.push(this)
  }
  public postMessage(data: unknown): void {
    this.posted.push(data)
  }
  public addEventListener(_type: string, listener: (event: MessageEvent<unknown>) => void): void {
    this.listeners.push(listener)
  }
  public close(): void {
    this.closed = true
  }
  public emit(data: unknown): void {
    const event = new MessageEvent('message', { data })
    for (const listener of this.listeners) {
      listener(event)
    }
  }
}

afterEach(() => {
  FakeBroadcastChannel.instances.length = 0
  vi.unstubAllGlobals()
})

test('does not throw when publishing settings', () => {
  expect.hasAssertions()
  expect(() => {
    publishSettings(sanitizeConfig({ lanes: 4 }))
  }).not.toThrow()
})

test('returns an unsubscribe function', () => {
  expect.hasAssertions()
  const stop = subscribeSettings(noop)
  expect(stop).toBeTypeOf('function')
  stop()
})

test('is a no-op when BroadcastChannel is unavailable', () => {
  expect.hasAssertions()
  vi.stubGlobal('BroadcastChannel', null)
  expect(() => {
    publishSettings(sanitizeConfig({ lanes: 1 }))
  }).not.toThrow()
  const stop = subscribeSettings(noop)
  expect(stop()).toBe(false)
})

test('publishes through a BroadcastChannel when available', () => {
  expect.hasAssertions()
  vi.stubGlobal('BroadcastChannel', FakeBroadcastChannel)
  publishSettings(sanitizeConfig({ lanes: 5 }))
  const [channel] = FakeBroadcastChannel.instances
  expect(channel?.name).toBe('flow-comment-settings')
  expect(channel?.posted).toStrictEqual([sanitizeConfig({ lanes: 5 })])
  expect(channel?.closed).toBe(true)
})

test('delivers sanitized settings to subscribers', () => {
  expect.hasAssertions()
  vi.stubGlobal('BroadcastChannel', FakeBroadcastChannel)
  const received: number[] = []
  const stop = subscribeSettings((settings) => {
    received.push(settings.lanes)
  })
  const [channel] = FakeBroadcastChannel.instances
  channel?.emit({ lanes: 9 })
  channel?.emit('not a record')
  expect(received).toStrictEqual([9])
  stop()
  expect(channel?.closed).toBe(true)
})
