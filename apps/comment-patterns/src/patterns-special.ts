// Runs with bun.
import { MEMBER_BADGE, pattern, superChatColors, svgImage } from './pattern-builder'
import type { CommentPattern } from './pattern-types'

export const SPECIAL_PATTERNS: readonly CommentPattern[] = [
  pattern({
    category: 'special',
    description: 'meta.type = system',
    id: 'system',
    label: 'システムコメント',
    patch: {
      comment: '配信のルールを確認してください',
      meta: { label: 'システム', type: 'system' },
    },
  }),
  pattern({
    category: 'special',
    description: 'sourceRoom バッジ',
    id: 'source-room',
    label: '別枠コメント',
    patch: {
      comment: 'こちらから応援しています！',
      sourceRoom: { name: '別枠', profileImage: svgImage('枠', '#607d8b') },
    },
  }),
  pattern({
    category: 'special',
    description: 'すべての項目を同時に付与',
    id: 'all-options',
    label: '全オプション同時',
    patch: {
      badges: [
        { label: '🔧', url: '' },
        { label: 'メンバー', url: MEMBER_BADGE },
      ],
      colors: superChatColors('rgb(30, 136, 229)'),
      comment: '今日も最高の配信！',
      currency: 'JPY',
      displayName: '全オプション',
      giftCount: 3,
      giftReceivers: [{ label: '受取人', url: '' }],
      giftType: 'superchat',
      hasGift: true,
      isFirstTime: true,
      isMember: true,
      isModerator: true,
      isOwner: true,
      isQuestion: true,
      isRepeater: true,
      isSponsorshipGiftReceiver: true,
      isSponsorshipGiftSender: true,
      isSupporter: true,
      membership: { primary: 'メンバー', sub: 'プラチナ' },
      meta: { hasMemo: true, hasNickname: true },
      nickname: 'オール',
      paidText: '¥1,000',
      price: 1000,
      screenName: '@all_options',
      sourceRoom: { name: '別枠', profileImage: svgImage('枠', '#607d8b') },
      tier: 4,
    },
  }),
]
