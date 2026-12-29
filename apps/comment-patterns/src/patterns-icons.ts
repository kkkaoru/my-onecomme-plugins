// Runs with bun.
import { AVATAR_VARIANTS, pattern } from './pattern-builder'
import type { CommentPattern } from './pattern-types'

const [INITIAL, GRADIENT, EMOJI, FACE, PHOTO, RING] = AVATAR_VARIANTS

export const ICON_PATTERNS: readonly CommentPattern[] = [
  pattern({
    category: 'icon',
    description: 'イニシャルアイコン',
    id: 'icon-initial',
    label: 'イニシャルアイコン',
    patch: { comment: 'こんばんは！', profileImage: String(INITIAL) },
  }),
  pattern({
    category: 'icon',
    description: 'グラデーションアイコン',
    id: 'icon-gradient',
    label: 'グラデーションアイコン',
    patch: { comment: '配信楽しみ！', profileImage: String(GRADIENT) },
  }),
  pattern({
    category: 'icon',
    description: '絵文字アイコン',
    id: 'icon-emoji',
    label: '絵文字アイコン',
    patch: { comment: 'わくわく！', profileImage: String(EMOJI) },
  }),
  pattern({
    category: 'icon',
    description: 'イラスト（顔）アイコン',
    id: 'icon-face',
    label: 'イラストアイコン',
    patch: { comment: 'いいね！', profileImage: String(FACE) },
  }),
  pattern({
    category: 'icon',
    description: '写真風アイコン',
    id: 'icon-photo',
    label: '写真風アイコン',
    patch: { comment: 'すごい！', profileImage: String(PHOTO) },
  }),
  pattern({
    category: 'icon',
    description: 'リング付きアイコン',
    id: 'icon-ring',
    label: 'リングアイコン',
    patch: { comment: 'また来ます！', profileImage: String(RING) },
  }),
  pattern({
    category: 'icon',
    description: 'アイコンなし（OneComme の既定アイコン）',
    id: 'icon-none',
    label: 'アイコンなし',
    patch: { comment: 'なるほど！', profileImage: '' },
  }),
]
