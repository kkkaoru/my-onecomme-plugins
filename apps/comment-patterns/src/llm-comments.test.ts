// Runs with bun.
import { afterEach, expect, test, vi } from 'vitest'

import { generateCommentText, pickLanguage } from './llm-comments'

afterEach(() => {
  vi.unstubAllGlobals()
})

const json = (body: unknown, status = 200): Response => Response.json(body, { status })

const completion = (content: string): unknown => ({
  choices: [{ message: { content } }],
})

test('picks Japanese most of the time and other languages occasionally', () => {
  expect.hasAssertions()
  expect([
    pickLanguage(() => 0.1),
    pickLanguage(() => 0.87),
    pickLanguage(() => 0.92),
    pickLanguage(() => 0.99),
  ]).toStrictEqual(['ja', 'en', 'ko', 'es'])
})

test('generates a Japanese comment through the local endpoint', async () => {
  expect.hasAssertions()
  const calls: string[] = []
  const fetchImpl: typeof fetch = (input, init) => {
    calls.push(String(input))
    expect(String(init?.body)).toContain('日本語')
    return Promise.resolve(json(completion('こんにちは！')))
  }
  const text = await generateCommentText('http://127.0.0.1:11435/', {
    fetchImpl,
    random: () => 0.1,
  })
  expect(text).toBe('こんにちは！')
  expect(calls[0]).toBe('http://127.0.0.1:11435/v1/chat/completions')
})

test('sanitizes quotes, numbering and newlines', async () => {
  expect.hasAssertions()
  const text = await generateCommentText('http://localhost', {
    fetchImpl: () => Promise.resolve(json(completion('1. 「いいね！」\n2. 次'))),
    random: () => 0.1,
  })
  expect(text).toBe('いいね！')
})

test('falls back to Japanese when the model answers in another language', async () => {
  expect.hasAssertions()
  const text = await generateCommentText('http://localhost', {
    fetchImpl: () => Promise.resolve(json(completion('Hello there'))),
    random: () => 0.1,
  })
  expect(['こんにちは！', '配信ありがとう！', 'たのしい配信ですね', 'おつかれさま！']).toContain(
    text,
  )
})

test('returns null for forbidden endings and meta descriptions', async () => {
  expect.hasAssertions()
  const texts = ['こんにちはです', 'リスナーです', 'コメントです！', 'メンバーバッジ (クラウン)']
  const results = await Promise.all(
    texts.map((text) =>
      generateCommentText('http://localhost', {
        fetchImpl: () => Promise.resolve(json(completion(text))),
        random: () => 0.1,
      }),
    ),
  )
  expect(results).toStrictEqual([null, null, null, null])
})

test('returns null for empty or malformed responses', async () => {
  expect.hasAssertions()
  const empty = await generateCommentText('http://localhost', {
    fetchImpl: () => Promise.resolve(json(completion('   '))),
    random: () => 0.1,
  })
  const malformed = await generateCommentText('http://localhost', {
    fetchImpl: () => Promise.resolve(json({ choices: [] })),
    random: () => 0.1,
  })
  expect([empty, malformed]).toStrictEqual([null, null])
})

test('returns null when the model is unavailable or errors', async () => {
  expect.hasAssertions()
  const failed = await generateCommentText('http://localhost', {
    fetchImpl: () => Promise.resolve(json({}, 500)),
    random: () => 0.1,
  })
  const thrown = await generateCommentText('http://localhost', {
    fetchImpl: () => Promise.reject(new Error('offline')),
    random: () => 0.1,
  })
  expect([failed, thrown]).toStrictEqual([null, null])
})

test('accepts non-Japanese output for the other languages', async () => {
  expect.hasAssertions()
  const text = await generateCommentText('http://localhost', {
    fetchImpl: () => Promise.resolve(json(completion('Nice stream!'))),
    random: () => 0.87,
  })
  expect(text).toBe('Nice stream!')
})

test('uses global fetch and Math.random when options are omitted', async () => {
  expect.hasAssertions()
  vi.stubGlobal('fetch', () => Promise.resolve(json(completion('こんにちは！'))))
  const text = await generateCommentText('http://localhost')
  expect(text).toBe('こんにちは！')
})

test('returns null when choices is not an array', async () => {
  expect.hasAssertions()
  const text = await generateCommentText('http://localhost', {
    fetchImpl: () => Promise.resolve(json({ choices: 'x' })),
    random: () => 0.1,
  })
  expect(text).toBeNull()
})
