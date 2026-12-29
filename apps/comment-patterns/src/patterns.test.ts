// Runs with bun.
import { expect, test } from 'vitest'

import { isForbiddenComment } from './comment-policy'
import { svgImage } from './pattern-builder'
import type { CommentPattern } from './pattern-types'
import { PATTERNS, patternsForPlatform } from './patterns'

const plainText = (html: string): string => html.replaceAll(/<[^>]*>/gu, '')
const backgroundOf = (pattern: {
  readonly comment: { readonly colors?: Readonly<Record<string, string>> }
}): string => String(pattern.comment.colors?.['bodyBackgroundColor'])
const isForbiddenNormalPattern = (pattern: CommentPattern): boolean =>
  !pattern.system && isForbiddenComment(pattern.comment.comment)
const needsImageProfile = (pattern: CommentPattern): boolean =>
  !pattern.system && pattern.id !== 'icon-none'
const hasImageProfile = (pattern: CommentPattern): boolean =>
  pattern.comment.profileImage.startsWith('data:image/svg+xml')

test('has unique pattern ids', () => {
  expect.hasAssertions()
  const ids = PATTERNS.map((pattern) => pattern.id)
  expect(new Set(ids).size).toBe(ids.length)
})

test('fills required fields on every pattern', () => {
  expect.hasAssertions()
  const rows = PATTERNS.map((pattern) => [
    pattern.label !== '',
    pattern.description !== '',
    pattern.comment.id !== '',
    pattern.comment.userId !== '',
    pattern.comment.name !== '',
    pattern.comment.comment !== '',
  ])
  expect(rows.every((row) => row.every(Boolean))).toBe(true)
  expect(
    PATTERNS.filter((pattern) => needsImageProfile(pattern)).every((pattern) =>
      hasImageProfile(pattern),
    ),
  ).toBe(true)
})

test('covers every category', () => {
  expect.hasAssertions()
  const categories = [...new Set(PATTERNS.map((pattern) => pattern.category))].toSorted()
  expect(categories).toStrictEqual([
    'attribute',
    'badge',
    'basic',
    'gift',
    'icon',
    'length',
    'name',
    'paid',
    'special',
    'sticker',
  ])
})

test('includes paid and special options', () => {
  expect.hasAssertions()
  const byId = new Map(PATTERNS.map((pattern) => [pattern.id, pattern]))
  const checks = [
    byId.get('superchat-blue')?.comment.colors?.['bodyBackgroundColor'],
    byId.get('superchat-blue')?.comment.paidText,
    byId.get('gift')?.comment.hasGift,
    byId.get('member')?.comment.isMember,
    byId.get('membership-join')?.comment.membership?.primary,
    byId.get('gift-receiver')?.comment.isSponsorshipGiftReceiver,
    byId.get('system')?.comment.meta?.type,
    byId.get('all-options')?.comment.isOwner,
  ]
  expect(checks).toStrictEqual([
    'rgb(30, 136, 229)',
    '¥100',
    true,
    true,
    'メンバー',
    true,
    'system',
    true,
  ])
})

test('includes every super chat tier', () => {
  expect.hasAssertions()
  const superchats = PATTERNS.filter((pattern) => pattern.id.startsWith('superchat-'))
  const amounts = superchats.map((pattern) => pattern.comment.paidText)
  const backgrounds = new Set(
    superchats.map((pattern) => pattern.comment.colors?.['bodyBackgroundColor']),
  )
  expect(amounts).toStrictEqual(['¥100', '¥200', '¥500', '¥1,000', '¥2,000', '¥5,000', '¥10,000'])
  expect(backgrounds.size).toBe(7)
  const comments = superchats.map((pattern) => pattern.comment.comment)
  expect(comments.every((comment) => !comment.includes('ありがとうございます'))).toBe(true)
})

test('includes sticker and gift display types', () => {
  expect.hasAssertions()
  const ids = new Set(PATTERNS.map((pattern) => pattern.id))
  const required = [
    'sticker-custom',
    'emote',
    'sticker-unicode',
    'sticker-supersticker',
    'bilibili-sticker',
    'membership-join',
    'membership-comment',
    'membership-gift',
    'gift-receiver',
    'gift',
    'youtube-jewel',
    'youtube-jewel-multi',
    'twitch-sub',
    'twitch-resub',
    'twitch-subgift',
    'twitch-subgift-standalone',
    'twitch-bits',
    'twitch-channel-point',
    'twitch-powerup-bits',
    'twicas-gift',
    'niconama-gift',
    'showroom-gift',
    'mirrativ-gift',
    'mixch-gift',
    'tiktok-gift',
    'tiktok-free-gift',
    'moderation-held',
    'moderation-approved',
    'moderation-hidden',
    'translated',
    'icon-initial',
    'icon-gradient',
    'icon-emoji',
    'icon-face',
    'icon-photo',
    'icon-ring',
    'icon-none',
    'name-hiragana',
    'name-katakana',
    'name-kanji',
    'name-english-lower',
    'name-english-title',
    'name-english-full',
    'name-mixed',
    'youtube-jewel-no-message',
    'youtube-jewel-large',
    'youtube-jewel-pending',
    'youtube-handle',
    'youtube-original-user',
    'youtube-speech-text',
    'youtube-anonymous',
    'system-notice-deleted',
    'system-notice-timeout',
    'system-notice-held',
    'badge-member-crown',
    'badge-member-heart',
    'badge-member-star',
    'badge-member-shield',
    'badge-supporter-ribbon',
    'badge-verified',
    'badge-moderator-image',
    'badge-owner-image',
    'badge-multiple-images',
    'badge-text-and-image',
    'length-1',
    'length-5',
    'length-10',
    'length-30',
    'length-80',
    'length-150',
    'length-200',
  ]
  expect(required.filter((id) => !ids.has(id))).toStrictEqual([])
  expect(
    PATTERNS.filter((pattern) => pattern.category === 'sticker').length,
  ).toBeGreaterThanOrEqual(5)
  expect(PATTERNS.filter((pattern) => pattern.category === 'gift').length).toBeGreaterThanOrEqual(
    20,
  )
})

test('filters patterns by platform with common patterns included', () => {
  expect.hasAssertions()
  const ids = new Set(patternsForPlatform('youtube').map((pattern) => pattern.id))
  expect(ids.has('normal')).toBe(true)
  expect(ids.has('superchat-blue')).toBe(true)
  expect(ids.has('twitch-sub')).toBe(false)
  expect(ids.has('bilibili-sticker')).toBe(false)
  expect(patternsForPlatform('twitch').some((pattern) => pattern.id === 'twitch-sub')).toBe(true)
})

test('includes jewel gift varieties on youtube', () => {
  expect.hasAssertions()
  expect(
    patternsForPlatform('youtube')
      .filter((pattern) => pattern.id.startsWith('youtube-jewel'))
      .map((pattern) => pattern.id),
  ).toStrictEqual([
    'youtube-jewel',
    'youtube-jewel-multi',
    'youtube-jewel-no-message',
    'youtube-jewel-large',
    'youtube-jewel-pending',
  ])
})

test('covers every YouTube giftType', () => {
  expect.hasAssertions()
  const giftTypes = new Set(
    patternsForPlatform('youtube')
      .map((pattern) => pattern.comment.giftType)
      .filter((giftType) => giftType !== undefined),
  )
  expect([...giftTypes].toSorted()).toStrictEqual([
    'giftreceived',
    'jewel',
    'milestonechat',
    'sponsorgift',
    'subscribe',
    'superchat',
    'supersticker',
  ])
})

test('models jewel comments with the documented purple style and jewel count fields', () => {
  expect.hasAssertions()
  const jewels = patternsForPlatform('youtube').filter(
    (pattern) => pattern.comment.giftType === 'jewel',
  )
  expect({
    backgrounds: jewels.map((pattern) => backgroundOf(pattern)),
    currencies: jewels.map((pattern) => pattern.comment.currency),
    jewels: jewels.map((pattern) => pattern.comment.jewels),
    paidTexts: jewels.map((pattern) => pattern.comment.paidText),
    prices: jewels.map((pattern) => pattern.comment.price),
  }).toStrictEqual({
    backgrounds: [
      'rgb(116, 6, 172)',
      'rgb(116, 6, 172)',
      'rgb(116, 6, 172)',
      'rgb(116, 6, 172)',
      'rgb(116, 6, 172)',
    ],
    currencies: [undefined, undefined, undefined, undefined, undefined],
    jewels: [500, 500, 500, 500, undefined],
    paidTexts: [undefined, undefined, undefined, undefined, undefined],
    prices: [500, 2500, 500, 5000, undefined],
  })
})

test('includes YouTube handle, original user, and speechText options', () => {
  expect.hasAssertions()
  const byId = new Map(PATTERNS.map((pattern) => [pattern.id, pattern]))
  expect(byId.get('youtube-handle')?.comment.screenName).toBe('@youtube_handle')
  expect(byId.get('youtube-original-user')?.comment.originalUser?.name).toBe('元の名前')
  expect(byId.get('youtube-original-user')?.comment.originalProfileImage).toContain(
    'data:image/svg+xml',
  )
  expect(byId.get('youtube-speech-text')?.comment.speechText).toBe('よみあげよう')
})

test('keeps comment text within YouTube max length and varies lengths', () => {
  expect.hasAssertions()
  const lengths = PATTERNS.map((pattern) => plainText(pattern.comment.comment).length)
  expect(Math.max(...lengths)).toBeLessThanOrEqual(200)
  expect([1, 5, 10, 30, 80, 150, 200].every((length) => lengths.includes(length))).toBe(true)
})

test('avoids forbidden and meta-describing comment texts in normal patterns', () => {
  expect.hasAssertions()
  const forbidden = PATTERNS.filter((pattern) => isForbiddenNormalPattern(pattern))
  expect(forbidden.map((pattern) => pattern.id)).toStrictEqual([])
})

test('builds inline svg data urls', () => {
  expect.hasAssertions()
  const url = svgImage('M', '#2ba640')
  expect([
    url.startsWith('data:image/svg+xml;utf8,'),
    decodeURIComponent(url).includes('fill="#2ba640"'),
  ]).toStrictEqual([true, true])
})
