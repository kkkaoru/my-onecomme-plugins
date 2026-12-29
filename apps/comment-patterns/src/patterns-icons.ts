// Runs with bun.
import { AVATAR_VARIANTS, pattern } from './pattern-builder'
import type { CommentPattern } from './pattern-types'

const [INITIAL, GRADIENT, EMOJI, FACE, PHOTO, RING] = AVATAR_VARIANTS

export const ICON_PATTERNS: readonly CommentPattern[] = [
  pattern({
    category: 'icon',
    description: '笑顔の画像アイコン',
    id: 'icon-initial',
    label: '笑顔アイコン',
    patch: {
      comment: 'こんばんは！',
      displayName: 'みなと',
      name: 'みなと',
      profileImage: String(INITIAL),
    },
  }),
  pattern({
    category: 'icon',
    description: '風景の画像アイコン',
    id: 'icon-gradient',
    label: '風景アイコン',
    patch: {
      comment: '配信楽しみ！',
      displayName: 'そらまめ',
      name: 'そらまめ',
      profileImage: String(GRADIENT),
    },
  }),
  pattern({
    category: 'icon',
    description: 'ネコの画像アイコン',
    id: 'icon-emoji',
    label: 'ネコアイコン',
    patch: {
      comment: 'わくわく！',
      displayName: 'かえで',
      name: 'かえで',
      profileImage: String(EMOJI),
    },
  }),
  pattern({
    category: 'icon',
    description: '花の画像アイコン',
    id: 'icon-face',
    label: 'フラワーアイコン',
    patch: { comment: 'いいね！', displayName: 'ゆず', name: 'ゆず', profileImage: String(FACE) },
  }),
  pattern({
    category: 'icon',
    description: '星の画像アイコン',
    id: 'icon-photo',
    label: 'スターアイコン',
    patch: { comment: 'すごい！', displayName: 'れん', name: 'れん', profileImage: String(PHOTO) },
  }),
  pattern({
    category: 'icon',
    description: '波の画像アイコン',
    id: 'icon-ring',
    label: 'ウェーブアイコン',
    patch: {
      comment: 'また来ます！',
      displayName: 'あおい',
      name: 'あおい',
      profileImage: String(RING),
    },
  }),
  pattern({
    category: 'icon',
    description: 'アイコンなし（OneComme の既定アイコン）',
    id: 'icon-none',
    label: 'アイコンなし',
    patch: {
      comment: 'なるほど！',
      displayName: 'アイコンなし',
      name: 'アイコンなし',
      profileImage: '',
    },
  }),
]
