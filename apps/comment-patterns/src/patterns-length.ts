// Runs with bun.
import { pattern } from './pattern-builder'
import type { CommentPattern } from './pattern-types'
import { YOUTUBE_MAX_COMMENT_LENGTH } from './plugin-constants'

const LENGTH_5 = 5
const LENGTH_10 = 10
const LENGTH_30 = 30
const LENGTH_80 = 80
const LENGTH_150 = 150

const LENGTHS: readonly number[] = [
  1,
  LENGTH_5,
  LENGTH_10,
  LENGTH_30,
  LENGTH_80,
  LENGTH_150,
  YOUTUBE_MAX_COMMENT_LENGTH,
]

const textFor = (length: number): string => 'あ'.repeat(length)

export const LENGTH_PATTERNS: readonly CommentPattern[] = LENGTHS.map((length) =>
  pattern({
    category: 'length',
    description: `YouTube 上限 ${YOUTUBE_MAX_COMMENT_LENGTH} 文字までの ${length} 文字コメント`,
    id: `length-${length}`,
    label: `文字数 ${length}`,
    patch: { comment: textFor(length) },
  }),
)
