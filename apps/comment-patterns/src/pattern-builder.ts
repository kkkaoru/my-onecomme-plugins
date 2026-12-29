// Runs with bun.
// パターン定義の共通ヘルパー。
import { AVATAR_VARIANTS, LISTENER_NAMES } from './pattern-assets'
import type { CommentPattern, PatternComment, PatternSpec } from './pattern-types'

export {
  AVATAR_VARIANTS,
  EMOTE_IMAGE,
  GIFT_IMAGE,
  JEWEL_IMAGES,
  LISTENER_NAMES,
  MEMBER_BADGE,
  MEMBER_BADGE_HEART,
  MEMBER_BADGE_SHIELD,
  MEMBER_BADGE_STAR,
  MEMBER_BADGES,
  MODERATOR_BADGE,
  OWNER_BADGE,
  STAMP_IMAGE,
  SUPER_STICKER_IMAGE,
  SUPPORTER_BADGE,
  VERIFIED_BADGE,
  superChatColors,
  svgImage,
} from './pattern-assets'

const hashOf = (id: string): number => {
  const hash = { value: 0 }
  for (const char of id) {
    hash.value += Number(char.codePointAt(0))
  }
  return hash.value
}

const avatarFor = (id: string): string => {
  const hash = hashOf(id)
  return String(AVATAR_VARIANTS[hash % AVATAR_VARIANTS.length])
}

const nameFor = (id: string): string => {
  const hash = hashOf(id)
  return String(LISTENER_NAMES[hash % LISTENER_NAMES.length])
}

const base = (id: string): PatternComment => ({
  comment: 'こんばんは！',
  displayName: nameFor(id),
  id: `pattern-${id}`,
  name: nameFor(id),
  profileImage: avatarFor(id),
  userId: `pattern-user-${id}`,
})

export const pattern = (spec: PatternSpec): CommentPattern => ({
  category: spec.category,
  comment: { ...base(spec.id), ...spec.patch },
  description: spec.description,
  id: spec.id,
  label: spec.label,
  platform: 'common',
  system: spec.system === true,
})
