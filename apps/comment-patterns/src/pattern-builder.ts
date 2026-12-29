// Runs with bun.
// パターン定義の共通ヘルパー。
import { avatarForName, LISTENER_NAMES } from './pattern-assets'
import type { CommentPattern, PatternComment, PatternSpec } from './pattern-types'

export {
  AVATAR_VARIANTS,
  avatarForName,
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

const nameFor = (id: string): string => {
  const hash = hashOf(id)
  return String(LISTENER_NAMES[hash % LISTENER_NAMES.length])
}

const base = (id: string): PatternComment => {
  const name = nameFor(id)
  return {
    comment: 'こんばんは！',
    displayName: name,
    id: `pattern-${id}`,
    name,
    profileImage: avatarForName(name),
    userId: `pattern-user-${id}`,
  }
}

export const pattern = (spec: PatternSpec): CommentPattern => {
  const merged = { ...base(spec.id), ...spec.patch }
  const profileImage = spec.patch.profileImage ?? avatarForName(merged.name)
  return {
    category: spec.category,
    comment: { ...merged, profileImage },
    description: spec.description,
    id: spec.id,
    label: spec.label,
    platform: 'common',
    system: spec.system === true,
  }
}
