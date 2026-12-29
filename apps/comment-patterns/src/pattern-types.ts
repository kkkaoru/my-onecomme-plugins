// Runs with bun.
// わんコメのコメントオプションを表す型。
import type { PatternPlatform } from './platforms'

export type PatternCategory =
  | 'basic'
  | 'attribute'
  | 'badge'
  | 'icon'
  | 'length'
  | 'name'
  | 'sticker'
  | 'gift'
  | 'paid'
  | 'special'

export interface PatternComment {
  readonly id: string
  readonly userId: string
  readonly name: string
  readonly comment: string
  readonly profileImage: string
  readonly anonymity?: boolean
  readonly bits?: string
  readonly commentVisible?: boolean
  readonly displayName?: string
  readonly event?: Readonly<Record<string, unknown>>
  readonly g?: number
  readonly gift?: Readonly<Record<string, unknown>>
  readonly giftData?: Readonly<Record<string, unknown>>
  readonly giftId?: string
  readonly giftMembershipLevelName?: string
  readonly gt?: number
  readonly isAnonymous?: boolean
  readonly isFreeGift?: boolean
  readonly isReaction?: boolean
  readonly item?: Readonly<Record<string, unknown>>
  readonly jewels?: number
  readonly kind?: number
  readonly liveId?: string
  readonly messageId?: string
  readonly n?: number
  readonly no?: number
  readonly origin?: Readonly<Record<string, unknown>>
  readonly premium?: boolean
  readonly originalProfileImage?: string
  readonly originalUser?: { readonly name?: string; readonly profileImage?: string }
  readonly reward?: Readonly<Record<string, unknown>>
  readonly speechText?: string
  readonly subType?: string
  readonly subscriber?: string
  readonly superChatData?: Readonly<Record<string, unknown>>
  readonly timestamp?: string
  readonly translated?: string
  readonly unit?: string
  readonly nickname?: string
  readonly screenName?: string
  readonly isOwner?: boolean
  readonly isModerator?: boolean
  readonly isMember?: boolean
  readonly isSupporter?: boolean
  readonly isFirstTime?: boolean
  readonly isRepeater?: boolean
  readonly isQuestion?: boolean
  readonly hasGift?: boolean
  readonly giftCount?: number
  readonly price?: number
  readonly paidText?: string
  readonly tier?: number
  readonly currency?: string
  readonly giftType?: string
  readonly autoModerated?: boolean
  readonly approvedAfterAutoModeration?: boolean
  readonly membership?: { readonly primary: string; readonly sub: string }
  readonly badges?: readonly { readonly label: string; readonly url: string }[]
  readonly giftReceivers?: readonly { readonly label: string; readonly url: string }[]
  readonly isSponsorshipGiftReceiver?: boolean
  readonly isSponsorshipGiftSender?: boolean
  readonly colors?: Readonly<Record<string, string>>
  readonly meta?: {
    readonly anonymity?: boolean
    readonly type?: string
    readonly label?: string
    readonly hasNickname?: boolean
    readonly hasMemo?: boolean
  }
  readonly sourceRoom?: { readonly name: string; readonly profileImage: string }
}

export interface CommentPattern {
  readonly id: string
  readonly label: string
  readonly category: PatternCategory
  readonly description: string
  readonly comment: PatternComment
  readonly platform: PatternPlatform | 'common'
  readonly system: boolean
}

export interface PatternSpec {
  readonly category: PatternCategory
  readonly description: string
  readonly id: string
  readonly label: string
  readonly patch: Partial<PatternComment>
  readonly system?: boolean
}
