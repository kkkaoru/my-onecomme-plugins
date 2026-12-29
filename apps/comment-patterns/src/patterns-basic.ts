// Runs with bun.
import { pattern } from './pattern-builder'
import type { CommentPattern } from './pattern-types'
import { LENGTH_PATTERNS } from './patterns-length'

export const BASIC_PATTERNS: readonly CommentPattern[] = [
  pattern({
    category: 'basic',
    description: '名前と本文だけの基本形',
    id: 'normal',
    label: '通常コメント',
    patch: {},
  }),
  pattern({
    category: 'basic',
    description: '初見フラグ付き',
    id: 'first-time',
    label: '初見さん',
    patch: { comment: 'はじめまして！', isFirstTime: true },
  }),
  pattern({
    category: 'basic',
    description: 'リピーターフラグ付き',
    id: 'repeater',
    label: 'リピーター',
    patch: { comment: 'また来ました！', isRepeater: true },
  }),
  pattern({
    category: 'basic',
    description: '改行と装飾を含む本文',
    id: 'multiline',
    label: '改行とHTML',
    patch: { comment: '1行目<br><b>2行目</b>も見てね' },
  }),
  ...LENGTH_PATTERNS,
]
