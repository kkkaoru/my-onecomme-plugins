// Runs with bun.
import {
  EMOTE_IMAGE,
  GIFT_IMAGE,
  STAMP_IMAGE,
  SUPER_STICKER_IMAGE,
  pattern,
  superChatColors,
} from './pattern-builder'
import type { CommentPattern } from './pattern-types'

export const STICKER_PATTERNS: readonly CommentPattern[] = [
  pattern({
    category: 'sticker',
    description: 'カスタムスタンプ (plain img)',
    id: 'sticker-custom',
    label: 'カスタムスタンプ',
    patch: { comment: `かわいいスタンプ <img src="${STAMP_IMAGE}" alt="スタンプ" />` },
  }),
  pattern({
    category: 'sticker',
    description: 'エモート画像 (img.emote-image)',
    id: 'emote',
    label: 'エモート画像',
    patch: {
      comment: `<img class="emote-image" src="${EMOTE_IMAGE}" alt="エモート" /> かわいい！`,
    },
  }),
  pattern({
    category: 'sticker',
    description: 'Unicode 絵文字',
    id: 'sticker-unicode',
    label: 'Unicode 絵文字',
    patch: { comment: '😊🎉👍 わくわく！' },
  }),
  pattern({
    category: 'sticker',
    description: 'YouTube Super Sticker',
    id: 'sticker-supersticker',
    label: 'スーパースタンプ',
    patch: {
      colors: superChatColors('rgb(0, 191, 165)'),
      comment: `<img class="gift-image gift-sticker" src="${SUPER_STICKER_IMAGE}" width="72" height="72" alt="スーパースタンプ" />`,
      currency: 'JPY',
      giftType: 'supersticker',
      hasGift: true,
      paidText: '¥500',
      price: 500,
      tier: 3,
    },
  }),
  pattern({
    category: 'sticker',
    description: 'Bilibili のステッカーギフト',
    id: 'bilibili-sticker',
    label: 'Bilibili ステッカー',
    patch: {
      comment: `<img class="gift-image" src="${GIFT_IMAGE}" alt="スティッカー" /> x 3`,
      giftCount: 3,
      giftData: { giftId: '1000', num: 3, price: 1000 },
      giftId: '1000',
      giftType: 'sticker',
      hasGift: true,
      price: 1000,
    },
  }),
]
