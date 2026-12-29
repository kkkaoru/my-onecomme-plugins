// Runs with bun.
import { afterEach, expect, test, vi } from 'vitest'

import { readState, resolveServiceId, sendCustom, sendPattern, sendPatterns } from './onecomme-api'
import { PATTERNS } from './patterns'
import type { SendResult } from './plugin-types'

const [normalPattern] = PATTERNS

afterEach(() => {
  vi.unstubAllGlobals()
})

const resolveUrl = (input: unknown): string => {
  if (typeof input === 'string') {
    return input
  }
  if (input instanceof URL) {
    return input.toString()
  }
  if (input instanceof Request) {
    return input.url
  }
  return ''
}

const stubFetch = (
  handler: (url: string, init?: RequestInit) => Response | Promise<Response>,
): void => {
  vi.stubGlobal('fetch', (input: unknown, init?: RequestInit) => {
    const url = resolveUrl(input)
    return handler(url, init)
  })
}

const noopLog = (): void => undefined

const bodyOf = (init?: RequestInit): string => String(init?.body ?? '')

const callLabel = (url: string, init?: RequestInit): string => {
  const method = init?.method ?? ''
  return `${url} ${method}`
}

const json = (body: unknown, status = 200): Response => Response.json(body, { status })

const stubServiceAndSuccess = (): void => {
  stubFetch((url) => {
    if (url.endsWith('/comments')) {
      return json({ status: 'success' })
    }
    return json([{ id: 'service-1' }])
  })
}

const isSendResult = (value: unknown): value is SendResult => {
  if (typeof value !== 'object' || value === null) {
    return false
  }
  const entries = new Map(Object.entries(value))
  return typeof entries.get('id') === 'string' && typeof entries.get('ok') === 'boolean'
}

const resultsOf = (value: unknown): readonly SendResult[] => {
  if (typeof value !== 'object' || value === null) {
    return []
  }
  const entries = new Map(Object.entries(value))
  const results = entries.get('results')
  return Array.isArray(results) ? results.filter((item) => isSendResult(item)) : []
}

const okOf = (value: unknown): boolean => {
  if (typeof value !== 'object' || value === null) {
    return false
  }
  return new Map(Object.entries(value)).get('ok') === true
}

test('resolves a requested service id first', async () => {
  expect.hasAssertions()
  expect(await resolveServiceId('requested', 'saved')).toBe('requested')
})

test('resolves the saved service id next', async () => {
  expect.hasAssertions()
  expect(await resolveServiceId('', 'saved')).toBe('saved')
})

test('resolves the first service from the api', async () => {
  expect.hasAssertions()
  stubFetch(() => json([{ id: 'first' }]))
  expect(await resolveServiceId('', '')).toBe('first')
})

test('returns empty when services are unavailable', async () => {
  expect.hasAssertions()
  stubFetch(() => json({ message: 'bad' }, 500))
  expect(await resolveServiceId('', '')).toBe('')
  stubFetch(() => json({ message: 'not array' }))
  expect(await resolveServiceId('', '')).toBe('')
})

test('sends a pattern and returns the response', async () => {
  expect.hasAssertions()
  const calls: string[] = []
  stubFetch((url, init) => {
    calls.push(callLabel(url, init))
    return json({ status: 'success' })
  })
  const result = await sendPattern(normalPattern!, 'service-1')
  expect(result).toStrictEqual({
    id: 'normal',
    ok: true,
    response: { status: 'success' },
    status: 200,
  })
  expect(calls).toStrictEqual(['http://127.0.0.1:11180/api/comments POST'])
})

const signatureOfBody = (body: string): string => {
  const parsed: unknown = JSON.parse(body)
  if (typeof parsed !== 'object' || parsed === null) {
    return ''
  }
  const comment = new Map(Object.entries(parsed)).get('comment')
  if (typeof comment !== 'object' || comment === null) {
    return ''
  }
  const entries = new Map(Object.entries(comment))
  return [
    String(entries.get('comment')),
    String(entries.get('displayName') ?? entries.get('name')),
    String(entries.get('profileImage')),
  ].join('|')
}

test('varies consecutive identical patterns to avoid duplicate displays', async () => {
  expect.hasAssertions()
  const bodies: string[] = []
  stubFetch((_url, init) => {
    bodies.push(bodyOf(init))
    return json({ status: 'success' })
  })
  const pattern = PATTERNS.find((item) => item.id === 'normal')
  await sendPattern(pattern!, 'service-1')
  await sendPattern(pattern!, 'service-1')
  const signatures = bodies.map((body) => signatureOfBody(body))
  expect(signatures[0]).not.toBe(signatures[1])
})

test('sends system notice patterns through the system endpoint', async () => {
  expect.hasAssertions()
  const systemPattern = PATTERNS.find((pattern) => pattern.system)
  const calls: string[] = []
  stubFetch((url) => {
    calls.push(url)
    return json({ status: 'success' })
  })
  const result = await sendPattern(systemPattern!, 'service-1')
  expect(result.ok).toBe(true)
  expect(calls[0]?.endsWith('/comments/system')).toBe(true)
})

test('returns plain text when a system response is not json', async () => {
  expect.hasAssertions()
  const systemPattern = PATTERNS.find((pattern) => pattern.system)
  stubFetch(() => new Response('plain', { status: 500 }))
  const result = await sendPattern(systemPattern!, 'service-1')
  expect(result.ok).toBe(false)
  expect(result.response).toBe('plain')
})

test('returns a failed result when fetch throws', async () => {
  expect.hasAssertions()
  stubFetch(() => {
    throw new Error('network')
  })
  expect(await sendPattern(normalPattern!, 'service-1')).toStrictEqual({
    error: 'network',
    id: 'normal',
    ok: false,
  })
})

test('falls back to raw text for non-json responses', async () => {
  expect.hasAssertions()
  stubFetch(() => new Response('plain error', { status: 500 }))
  expect(await sendPattern(normalPattern!, 'service-1')).toStrictEqual({
    id: 'normal',
    ok: false,
    response: 'plain error',
    status: 500,
  })
})

test('sends every requested pattern and reports failures', async () => {
  expect.hasAssertions()
  stubServiceAndSuccess()
  const response = await sendPatterns({ ids: ['normal', 'missing'] }, '', noopLog)
  expect([response.code, okOf(response.response)]).toStrictEqual([200, false])
  expect(resultsOf(response.response).map((result) => result.id)).toStrictEqual([
    'normal',
    'missing',
  ])
})

test('rejects sending when no service is found', async () => {
  expect.hasAssertions()
  stubFetch(() => json([], 200))
  const response = await sendPatterns({ ids: ['normal'] }, '', noopLog)
  expect(response).toStrictEqual({
    code: 400,
    response: { error: 'service not found', ok: false },
  })
})

test('sends a custom comment and validates the body', async () => {
  expect.hasAssertions()
  stubFetch(() => json({ status: 'success' }))
  const invalid = await sendCustom({}, 'service-1', noopLog)
  expect(invalid.code).toBe(400)
  const response = await sendCustom({ comment: { comment: 'hi' } }, 'service-1', noopLog)
  expect(response.code).toBe(200)
})

test('rejects custom send when no service is found', async () => {
  expect.hasAssertions()
  stubFetch(() => json([], 200))
  const response = await sendCustom({ comment: { comment: 'hi' } }, '', noopLog)
  expect(response).toStrictEqual({
    code: 400,
    response: { error: 'service not found', ok: false },
  })
})

test('reports failed custom send responses', async () => {
  expect.hasAssertions()
  stubFetch(() => json({ error: 'bad' }, 400))
  const response = await sendCustom({ comment: { comment: 'hi' } }, 'service-1', noopLog)
  expect([response.code, okOf(response.response)]).toStrictEqual([200, false])
})

test('returns server error when custom send throws', async () => {
  expect.hasAssertions()
  stubFetch(() => {
    throw new Error('network')
  })
  const response = await sendCustom({ comment: { comment: 'hi' } }, 'service-1', noopLog)
  expect(response).toStrictEqual({
    code: 500,
    response: { error: 'network', ok: false },
  })
})

test('reads plugin state with api availability', async () => {
  expect.hasAssertions()
  stubFetch(() => json([{ id: 'service-1' }]))
  const snapshot = {
    autoMode: false,
    commentsPerSecond: 5,
    logCount: 2,
    platform: 'youtube',
    receivedCount: 3,
    serviceId: 'service-1',
  }
  const platforms = [
    { id: 'youtube', label: 'YouTube' },
    { id: 'twitch', label: 'Twitch' },
    { id: 'twicas', label: 'TwitCasting' },
    { id: 'niconama', label: 'ニコニコ' },
    { id: 'showroom', label: 'SHOWROOM' },
    { id: 'mirrativ', label: 'Mirrativ' },
    { id: 'mixch', label: 'MIXCHANNEL' },
    { id: 'bilibili', label: 'bilibili' },
    { id: 'tiktok', label: 'TikTok' },
  ]
  const ok = await readState(snapshot)
  expect(ok).toStrictEqual({
    apiReachable: true,
    autoMode: false,
    commentsPerSecond: 5,
    intervalMs: 200,
    logCount: 2,
    platform: 'youtube',
    platforms,
    receivedCount: 3,
    serviceId: 'service-1',
    services: [{ id: 'service-1' }],
    varietyCount: 76,
  })
  stubFetch(() => {
    throw new Error('down')
  })
  const failed = await readState({ ...snapshot, autoMode: true })
  expect(failed).toStrictEqual({
    apiReachable: false,
    autoMode: true,
    commentsPerSecond: 5,
    error: 'down',
    intervalMs: 200,
    logCount: 2,
    platform: 'youtube',
    platforms,
    receivedCount: 3,
    serviceId: 'service-1',
    services: [],
    varietyCount: 76,
  })
})
