// Runs with bun.
import type { CommentPattern } from './pattern-types'
import { BADGE_PATTERNS } from './patterns-badges'
import { ICON_PATTERNS } from './patterns-icons'
import { NAME_PATTERNS } from './patterns-names'

export const PROFILE_PATTERNS: readonly CommentPattern[] = [
  ...ICON_PATTERNS,
  ...NAME_PATTERNS,
  ...BADGE_PATTERNS,
]
