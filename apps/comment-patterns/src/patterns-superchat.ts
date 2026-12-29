// Runs with bun.
import { pattern, superChatColors } from './pattern-builder'
import type { CommentPattern } from './pattern-types'

interface SuperChatTier {
  readonly amount: string
  readonly background: string
  readonly id: string
  readonly label: string
  readonly price: number
  readonly tier: number
}

const SUPER_CHAT_TIERS: readonly SuperChatTier[] = [
  {
    amount: '¥100',
    background: 'rgb(30, 136, 229)',
    id: 'superchat-blue',
    label: 'スーパーチャット ブルー',
    price: 100,
    tier: 1,
  },
  {
    amount: '¥200',
    background: 'rgb(0, 184, 212)',
    id: 'superchat-cyan',
    label: 'スーパーチャット シアン',
    price: 200,
    tier: 2,
  },
  {
    amount: '¥500',
    background: 'rgb(0, 191, 165)',
    id: 'superchat-green',
    label: 'スーパーチャット グリーン',
    price: 500,
    tier: 3,
  },
  {
    amount: '¥1,000',
    background: 'rgb(255, 202, 40)',
    id: 'superchat-yellow',
    label: 'スーパーチャット イエロー',
    price: 1000,
    tier: 4,
  },
  {
    amount: '¥2,000',
    background: 'rgb(245, 124, 0)',
    id: 'superchat-orange',
    label: 'スーパーチャット オレンジ',
    price: 2000,
    tier: 5,
  },
  {
    amount: '¥5,000',
    background: 'rgb(194, 24, 91)',
    id: 'superchat-pink',
    label: 'スーパーチャット ピンク',
    price: 5000,
    tier: 6,
  },
  {
    amount: '¥10,000',
    background: 'rgb(208, 0, 0)',
    id: 'superchat-red',
    label: 'スーパーチャット レッド',
    price: 10_000,
    tier: 7,
  },
]

const superChatPattern = (tier: SuperChatTier): CommentPattern =>
  pattern({
    category: 'paid',
    description: `${tier.amount} と YouTube 配色`,
    id: tier.id,
    label: tier.label,
    patch: {
      colors: superChatColors(tier.background),
      comment: `スパチャで応援します！ ${tier.amount}`,
      currency: 'JPY',
      giftType: 'superchat',
      hasGift: true,
      paidText: tier.amount,
      price: tier.price,
      tier: tier.tier,
    },
  })

export const SUPERCHAT_PATTERNS: readonly CommentPattern[] = [
  ...SUPER_CHAT_TIERS.map((tier) => superChatPattern(tier)),
  pattern({
    category: 'paid',
    description: 'Bilibili のスーパーチャット',
    id: 'bilibili-superchat',
    label: 'Bilibili スーパーチャット',
    patch: {
      colors: superChatColors('rgb(0, 161, 214)'),
      comment: '応援しています！',
      hasGift: true,
      paidText: '¥1,000',
      price: 1000,
      superChatData: { price: 1000 },
    },
  }),
]
