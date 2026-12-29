import type { CommentPattern } from './pattern-types'
import { ATTRIBUTE_PATTERNS } from './patterns-attribute'
import { BASIC_PATTERNS } from './patterns-basic'
import { GIFT_PATTERNS } from './patterns-gifts'
import { PROFILE_PATTERNS } from './patterns-profile'
import { SPECIAL_PATTERNS } from './patterns-special'
import { STICKER_PATTERNS } from './patterns-stickers'
import { SUPERCHAT_PATTERNS } from './patterns-superchat'
import { YOUTUBE_EXTRA_PATTERNS } from './patterns-youtube-extra'
// Runs with bun.
// 全カテゴリのコメントパターンを1つの一覧にまとめる。
import type { PatternPlatform } from './platforms'

const SINGLE_PLATFORM: Readonly<Record<string, PatternPlatform>> = {
  'mirrativ-gift': 'mirrativ',
  'mixch-gift': 'mixch',
  'niconama-gift': 'niconama',
  'showroom-gift': 'showroom',
  'twicas-gift': 'twicas',
}

const platformOf = (id: string): PatternPlatform | 'common' => {
  if (
    id.startsWith('superchat-') ||
    id.startsWith('membership-') ||
    id.startsWith('youtube-') ||
    id.startsWith('moderation-') ||
    id.startsWith('system-notice-') ||
    id === 'gift' ||
    id === 'gift-receiver' ||
    id === 'sticker-custom' ||
    id === 'sticker-supersticker' ||
    id === 'translated'
  ) {
    return 'youtube'
  }
  if (id.startsWith('twitch-') || id === 'emote') {
    return 'twitch'
  }
  if (id === 'bilibili-superchat' || id === 'bilibili-sticker') {
    return 'bilibili'
  }
  if (id.startsWith('tiktok-')) {
    return 'tiktok'
  }
  return SINGLE_PLATFORM[id] ?? 'common'
}

const withPlatform = (pattern: CommentPattern): CommentPattern => ({
  ...pattern,
  platform: platformOf(pattern.id),
})

export const PATTERNS: readonly CommentPattern[] = [
  ...BASIC_PATTERNS,
  ...PROFILE_PATTERNS,
  ...ATTRIBUTE_PATTERNS,
  ...STICKER_PATTERNS,
  ...SUPERCHAT_PATTERNS,
  ...GIFT_PATTERNS,
  ...SPECIAL_PATTERNS,
  ...YOUTUBE_EXTRA_PATTERNS,
].map((pattern) => withPlatform(pattern))

export const patternsForPlatform = (platform: string): readonly CommentPattern[] =>
  PATTERNS.filter((pattern) => pattern.platform === 'common' || pattern.platform === platform)
