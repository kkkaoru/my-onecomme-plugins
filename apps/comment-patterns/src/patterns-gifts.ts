// Runs with bun.
import type { CommentPattern } from './pattern-types'
import { JEWEL_PATTERNS } from './patterns-gifts-jewel'
import { PLATFORM_GIFT_PATTERNS } from './patterns-gifts-platforms'
import { TWITCH_GIFT_PATTERNS } from './patterns-gifts-twitch'
import { YOUTUBE_GIFT_PATTERNS } from './patterns-gifts-youtube'

export const GIFT_PATTERNS: readonly CommentPattern[] = [
  ...YOUTUBE_GIFT_PATTERNS,
  ...JEWEL_PATTERNS,
  ...TWITCH_GIFT_PATTERNS,
  ...PLATFORM_GIFT_PATTERNS,
]
