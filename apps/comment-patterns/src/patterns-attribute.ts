// Runs with bun.
import { MEMBER_BADGE, MEMBER_BADGES, pattern } from './pattern-builder'
import type { CommentPattern } from './pattern-types'

export const ATTRIBUTE_PATTERNS: readonly CommentPattern[] = [
  pattern({
    category: 'attribute',
    description: 'isOwner',
    id: 'owner',
    label: '配信者',
    patch: { comment: '配信おつかれさま！', isOwner: true },
  }),
  pattern({
    category: 'attribute',
    description: 'isModerator とスパナバッジ',
    id: 'moderator',
    label: 'モデレーター',
    patch: {
      badges: [{ label: '🔧', url: '' }],
      comment: '落ち着いて楽しもうね',
      isModerator: true,
    },
  }),
  pattern({
    category: 'attribute',
    description: 'isMember とメンバーバッジ',
    id: 'member',
    label: 'メンバー',
    patch: { badges: MEMBER_BADGES, comment: 'いつも楽しく見ています！', isMember: true },
  }),
  pattern({
    category: 'attribute',
    description: 'isSupporter',
    id: 'supporter',
    label: 'サポーター',
    patch: { comment: '応援しています！', isSupporter: true },
  }),
  pattern({
    category: 'attribute',
    description: '文字と画像のバッジ',
    id: 'badges',
    label: 'バッジ複数',
    patch: {
      badges: [
        { label: '🔧', url: '' },
        { label: 'メンバー', url: MEMBER_BADGE },
        { label: 'サポーター', url: '' },
      ],
      comment: 'わくわくするね！',
    },
  }),
  pattern({
    category: 'attribute',
    description: 'nickname と hasNickname',
    id: 'nickname',
    label: 'ニックネーム',
    patch: {
      displayName: 'ニックネーム表示',
      meta: { hasNickname: true },
      nickname: 'ニック',
    },
  }),
  pattern({
    category: 'attribute',
    description: 'hasMemo',
    id: 'memo',
    label: 'メモ',
    patch: { meta: { hasMemo: true } },
  }),
  pattern({
    category: 'attribute',
    description: 'isQuestion',
    id: 'question',
    label: '質問',
    patch: { comment: 'この曲のタイトルは？', isQuestion: true },
  }),
]
