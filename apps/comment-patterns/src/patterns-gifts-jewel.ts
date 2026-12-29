// Runs with bun.
import { JEWEL_IMAGES, pattern, superChatColors } from './pattern-builder'
import type { CommentPattern } from './pattern-types'

// YouTube のジュエルギフトは濃紫 #7406ac + 白文字で表示される。
const JEWEL_COLORS = superChatColors('rgb(116, 6, 172)')
const [DIAMOND, RUBY, EMERALD, SAPPHIRE, TOPAZ] = JEWEL_IMAGES

export const JEWEL_PATTERNS: readonly CommentPattern[] = [
  pattern({
    category: 'gift',
    description: 'jewel: YouTube のギフト (ジュエル)',
    id: 'youtube-jewel',
    label: 'YouTube ギフト (ジュエル)',
    patch: {
      colors: JEWEL_COLORS,
      comment: `<img class="gift-image" src="${String(DIAMOND)}" alt="ジュエル" /> 500`,
      giftCount: 1,
      giftId: 'yt-jewel-1',
      giftType: 'jewel',
      hasGift: true,
      jewels: 500,
      price: 500,
    },
  }),
  pattern({
    category: 'gift',
    description: 'jewel: YouTube のギフト (ジュエル x5)',
    id: 'youtube-jewel-multi',
    label: 'YouTube ギフト (ジュエル x5)',
    patch: {
      colors: JEWEL_COLORS,
      comment: `<img class="gift-image" src="${String(RUBY)}" alt="ジュエル" /> 500 x 5`,
      giftCount: 5,
      giftId: 'yt-jewel-5',
      giftType: 'jewel',
      hasGift: true,
      jewels: 500,
      price: 2500,
    },
  }),
  pattern({
    category: 'gift',
    description: 'jewel: メッセージなしのジュエルギフト',
    id: 'youtube-jewel-no-message',
    label: 'YouTube ギフト (ジュエル メッセージなし)',
    patch: {
      colors: JEWEL_COLORS,
      comment: `<img class="gift-image" src="${String(EMERALD)}" alt="ジュエル" />`,
      giftCount: 1,
      giftId: 'yt-jewel-msgless',
      giftType: 'jewel',
      hasGift: true,
      jewels: 500,
      price: 500,
    },
  }),
  pattern({
    category: 'gift',
    description: 'jewel: ジュエルギフト x10',
    id: 'youtube-jewel-large',
    label: 'YouTube ギフト (ジュエル x10)',
    patch: {
      colors: JEWEL_COLORS,
      comment: `<img class="gift-image" src="${String(SAPPHIRE)}" alt="ジュエル" /> 500 x 10`,
      giftCount: 10,
      giftId: 'yt-jewel-10',
      giftType: 'jewel',
      hasGift: true,
      jewels: 500,
      price: 5000,
    },
  }),
  pattern({
    category: 'gift',
    description: 'jewel: 価格確定前のジュエルギフト',
    id: 'youtube-jewel-pending',
    label: 'YouTube ギフト (ジュエル 価格確定前)',
    patch: {
      colors: JEWEL_COLORS,
      comment: `<img class="gift-image" src="${String(TOPAZ)}" alt="ジュエル" /> 500`,
      giftCount: 1,
      giftId: 'yt-jewel-pending',
      giftType: 'jewel',
      hasGift: true,
    },
  }),
]
