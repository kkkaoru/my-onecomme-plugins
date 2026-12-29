// Runs with bun.
import { expect, test } from 'vitest'

import {
  createVariantState,
  nextVariant,
  setVariantTextProvider,
  signatureOf,
} from './comment-variants'
import { AVATAR_VARIANTS } from './pattern-builder'
import type { PatternComment } from './pattern-types'

const base = (overrides: Partial<PatternComment> = {}): PatternComment => ({
  comment: 'こんばんは！',
  displayName: 'みなと',
  id: 'pattern-normal',
  name: 'みなと',
  profileImage: 'data:image/svg+xml;utf8,one',
  userId: 'pattern-user-normal',
  ...overrides,
})

test('returns the base comment when the previous signature differs', () => {
  expect.hasAssertions()
  const state = createVariantState()
  const comment = base()
  expect(nextVariant(comment, state)).toBe(comment)
  expect(state.last).toBe(signatureOf(comment))
})

test('falls back to name when displayName is missing', () => {
  expect.hasAssertions()
  const source = base()
  const comment: PatternComment = {
    comment: source.comment,
    id: source.id,
    name: source.name,
    profileImage: source.profileImage,
    userId: source.userId,
  }
  expect(signatureOf(comment)).toContain('みなと')
})

test('varies name and icon when the same combination repeats', () => {
  expect.hasAssertions()
  const state = createVariantState()
  const first = nextVariant(base(), state)
  const second = nextVariant(base(), state)
  const third = nextVariant(base(), state)
  expect(signatureOf(second)).not.toBe(signatureOf(first))
  expect(signatureOf(third)).not.toBe(signatureOf(second))
  expect(second.name).not.toBe(first.name)
  expect(second.profileImage).not.toBe(first.profileImage)
})

test('skips the candidate name and icon when they match the base', () => {
  expect.hasAssertions()
  const state = createVariantState()
  const first = base({
    displayName: 'そらまめ',
    name: 'そらまめ',
    profileImage: String(AVATAR_VARIANTS[1]),
  })
  state.last = signatureOf(first)
  const second = nextVariant(first, state)
  expect(second.name).not.toBe(first.name)
  expect(second.profileImage).not.toBe(first.profileImage)
})

test('replaces repeated comment text with a different phrase', () => {
  expect.hasAssertions()
  const state = createVariantState()
  const first = nextVariant(base(), state)
  const second = nextVariant(base(), state)
  const third = nextVariant(base(), state)
  expect(first.comment).toBe('こんばんは！')
  expect(second.comment).not.toBe('こんばんは！')
  expect(third.comment).not.toBe(second.comment)
})

test('uses a generated text from the provider when it differs', () => {
  expect.hasAssertions()
  setVariantTextProvider(() => '生成されたコメント')
  const state = createVariantState()
  state.lastText = 'こんばんは！'
  const comment = nextVariant(base({ comment: 'こんばんは！' }), state)
  setVariantTextProvider(null)
  expect(comment.comment).toBe('生成されたコメント')
})

test('ignores a generated text that repeats the previous text', () => {
  expect.hasAssertions()
  setVariantTextProvider(() => 'こんにちは！')
  const state = createVariantState()
  state.lastText = 'こんにちは！'
  const comment = nextVariant(base({ comment: 'こんにちは！' }), state)
  setVariantTextProvider(null)
  expect(comment.comment).toBe('配信ありがとう！')
})

test('ignores a forbidden generated text', () => {
  expect.hasAssertions()
  setVariantTextProvider(() => 'メンバーバッジ (クラウン)')
  const state = createVariantState()
  state.lastText = 'こんばんは！'
  const comment = nextVariant(base({ comment: 'こんばんは！' }), state)
  setVariantTextProvider(null)
  expect(comment.comment).toBe('こんにちは！')
})

test('falls back when the provider returns nothing', () => {
  expect.hasAssertions()
  setVariantTextProvider(() => [][0])
  const state = createVariantState()
  state.lastText = 'こんばんは！'
  const comment = nextVariant(base({ comment: 'こんばんは！' }), state)
  setVariantTextProvider(null)
  expect(comment.comment).toBe('こんにちは！')
})

test('skips an alternate phrase that matches the previous text', () => {
  expect.hasAssertions()
  const state = createVariantState()
  state.lastText = 'こんにちは！'
  state.variant = 0
  const comment = nextVariant(base({ comment: 'こんにちは！' }), state)
  expect(comment.comment).not.toBe('こんにちは！')
  expect(comment.comment).toBe('配信ありがとう！')
})
