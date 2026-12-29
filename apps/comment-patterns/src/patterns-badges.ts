// Runs with bun.
import {
  MEMBER_BADGE,
  MEMBER_BADGE_HEART,
  MEMBER_BADGE_SHIELD,
  MEMBER_BADGE_STAR,
  MODERATOR_BADGE,
  OWNER_BADGE,
  SUPPORTER_BADGE,
  VERIFIED_BADGE,
  pattern,
} from './pattern-builder'
import type { CommentPattern } from './pattern-types'

export const BADGE_PATTERNS: readonly CommentPattern[] = [
  pattern({
    category: 'badge',
    description: 'メンバーバッジ (クラウン)',
    id: 'badge-member-crown',
    label: 'メンバーバッジ クラウン',
    patch: {
      badges: [{ label: 'メンバー', url: MEMBER_BADGE }],
      comment: 'こんばんは！',
      isMember: true,
    },
  }),
  pattern({
    category: 'badge',
    description: 'メンバーバッジ (ハート)',
    id: 'badge-member-heart',
    label: 'メンバーバッジ ハート',
    patch: {
      badges: [{ label: 'メンバー', url: MEMBER_BADGE_HEART }],
      comment: '配信ありがとう！',
      isMember: true,
    },
  }),
  pattern({
    category: 'badge',
    description: 'メンバーバッジ (スター)',
    id: 'badge-member-star',
    label: 'メンバーバッジ スター',
    patch: {
      badges: [{ label: 'メンバー', url: MEMBER_BADGE_STAR }],
      comment: 'たのしい配信だね',
      isMember: true,
    },
  }),
  pattern({
    category: 'badge',
    description: 'メンバーバッジ (シールド)',
    id: 'badge-member-shield',
    label: 'メンバーバッジ シールド',
    patch: {
      badges: [{ label: 'メンバー', url: MEMBER_BADGE_SHIELD }],
      comment: 'すごい！',
      isMember: true,
    },
  }),
  pattern({
    category: 'badge',
    description: 'サポーターバッジ (リボン)',
    id: 'badge-supporter-ribbon',
    label: 'サポーターバッジ リボン',
    patch: {
      badges: [{ label: 'サポーター', url: SUPPORTER_BADGE }],
      comment: 'ずっと応援してるよ！',
      isSupporter: true,
    },
  }),
  pattern({
    category: 'badge',
    description: '認証バッジ',
    id: 'badge-verified',
    label: '認証バッジ',
    patch: {
      badges: [{ label: '認証済み', url: VERIFIED_BADGE }],
      comment: 'なるほど！',
    },
  }),
  pattern({
    category: 'badge',
    description: 'モデレーターバッジ (画像)',
    id: 'badge-moderator-image',
    label: 'モデレーターバッジ 画像',
    patch: {
      badges: [{ label: 'モデレーター', url: MODERATOR_BADGE }],
      comment: 'いいね！',
      isModerator: true,
    },
  }),
  pattern({
    category: 'badge',
    description: '配信者バッジ (画像)',
    id: 'badge-owner-image',
    label: '配信者バッジ 画像',
    patch: {
      badges: [{ label: '配信者', url: OWNER_BADGE }],
      comment: '今日も楽しくいこう！',
      isOwner: true,
    },
  }),
  pattern({
    category: 'badge',
    description: '複数バッジ (画像)',
    id: 'badge-multiple-images',
    label: '複数バッジ 画像',
    patch: {
      badges: [
        { label: 'メンバー', url: MEMBER_BADGE },
        { label: 'ハート', url: MEMBER_BADGE_HEART },
        { label: '認証済み', url: VERIFIED_BADGE },
      ],
      comment: 'うれしい！',
    },
  }),
  pattern({
    category: 'badge',
    description: 'テキストと画像バッジ',
    id: 'badge-text-and-image',
    label: 'テキストと画像バッジ',
    patch: {
      badges: [
        { label: '🔧', url: '' },
        { label: 'メンバー', url: MEMBER_BADGE_STAR },
      ],
      comment: 'また来ます！',
    },
  }),
]
