// Runs with bun.
import { GIFT_IMAGE, MEMBER_BADGES, pattern, superChatColors } from './pattern-builder'
import type { CommentPattern } from './pattern-types'

const YOUTUBE_GREEN = superChatColors('rgb(15, 157, 88)')
const YOUTUBE_DARK_GREEN = superChatColors('rgb(23 118 13)')

export const YOUTUBE_GIFT_PATTERNS: readonly CommentPattern[] = [
  pattern({
    category: 'gift',
    description: 'メンバーシップ加入 (subscribe)',
    id: 'membership-join',
    label: 'メンバーシップ加入',
    patch: {
      badges: MEMBER_BADGES,
      colors: YOUTUBE_GREEN,
      comment: 'メンバーシップに加入しました',
      currency: 'JPY',
      giftType: 'subscribe',
      hasGift: true,
      isMember: true,
      membership: { primary: 'メンバー', sub: 'プラチナ' },
      price: 0,
    },
  }),
  pattern({
    category: 'gift',
    description: 'メンバーシップコメント (milestonechat)',
    id: 'membership-comment',
    label: 'メンバーシップコメント',
    patch: {
      badges: MEMBER_BADGES,
      colors: YOUTUBE_GREEN,
      comment: '記念日おめでとう！',
      currency: 'JPY',
      giftType: 'milestonechat',
      hasGift: true,
      isMember: true,
      membership: { primary: 'メンバー', sub: 'プラチナ' },
      price: 0,
    },
  }),
  pattern({
    category: 'gift',
    description: 'sponsorgift: メンバーシップギフトを贈る',
    id: 'membership-gift',
    label: 'メンバーシップギフト (贈る)',
    patch: {
      badges: MEMBER_BADGES,
      colors: YOUTUBE_DARK_GREEN,
      comment: `<img class="gift-image" src="${GIFT_IMAGE}" alt="ギフト" /> メンバーシップ ギフトを 2 個贈りました`,
      currency: 'JPY',
      giftCount: 2,
      giftMembershipLevelName: 'プラチナ',
      giftReceivers: [
        { label: '受取人 1', url: '' },
        { label: '受取人 2', url: '' },
      ],
      giftType: 'sponsorgift',
      hasGift: true,
      isMember: true,
      isSponsorshipGiftSender: true,
      membership: { primary: 'メンバー', sub: 'プラチナ' },
      price: 2,
    },
  }),
  pattern({
    category: 'gift',
    description: 'giftreceived: メンバーシップギフトを受け取る',
    id: 'gift-receiver',
    label: 'メンバーシップギフト (受け取る)',
    patch: {
      colors: YOUTUBE_GREEN,
      comment: 'メンバーシップギフトを受け取りました',
      currency: 'JPY',
      giftType: 'giftreceived',
      hasGift: true,
      isMember: false,
      isSponsorshipGiftReceiver: true,
      paidText: 'ギフト受取',
      price: 0,
    },
  }),
  pattern({
    category: 'gift',
    description: 'メンバーシップ以外の汎用ギフト (gift-image)',
    id: 'gift',
    label: '通常ギフト (gift-image)',
    patch: {
      comment: `<img class="gift-image" src="${GIFT_IMAGE}" alt="ギフト" /> プレゼント`,
      giftCount: 1,
      hasGift: true,
      paidText: '¥500',
      price: 500,
    },
  }),
]
