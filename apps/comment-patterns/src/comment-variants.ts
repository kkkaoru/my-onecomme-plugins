// Runs with bun.
import { isForbiddenComment } from './comment-policy'
import { AVATAR_VARIANTS, LISTENER_NAMES } from './pattern-assets'
import type { PatternComment } from './pattern-types'

export interface VariantState {
  last: string
  lastText: string
  variant: number
}

interface TextProviderBox {
  provider: (() => string | undefined) | null
}

const textProvider: TextProviderBox = { provider: null }

export const setVariantTextProvider = (provider: (() => string | undefined) | null): void => {
  textProvider.provider = provider
}

export const createVariantState = (): VariantState => ({
  last: '',
  lastText: '',
  variant: 0,
})

const ALT_COMMENTS: readonly string[] = [
  'こんにちは！',
  '配信ありがとう！',
  'たのしい配信ですね',
  'すごい！',
  'なるほど！',
  'おつかれさま！',
  '応援しています',
  'かわいい！',
  'いいね！',
  'また来ます！',
]

export const signatureOf = (comment: PatternComment): string =>
  [comment.comment, comment.displayName ?? comment.name, comment.profileImage].join('\u0000')

const pickName = (baseName: string, index: number): string => {
  const candidate = String(LISTENER_NAMES[index % LISTENER_NAMES.length])
  if (candidate === baseName) {
    return String(LISTENER_NAMES[(index + 1) % LISTENER_NAMES.length])
  }
  return candidate
}

const pickIcon = (baseIcon: string, index: number): string => {
  const candidate = String(AVATAR_VARIANTS[index % AVATAR_VARIANTS.length])
  if (candidate === baseIcon) {
    return String(AVATAR_VARIANTS[(index + 1) % AVATAR_VARIANTS.length])
  }
  return candidate
}

const pickText = (baseText: string, state: VariantState): string => {
  const generated = textProvider.provider?.()
  if (
    generated !== undefined &&
    generated !== '' &&
    !isForbiddenComment(generated) &&
    generated !== baseText &&
    generated !== state.lastText
  ) {
    return generated
  }
  const first = String(ALT_COMMENTS[state.variant % ALT_COMMENTS.length])
  if (first !== baseText && first !== state.lastText) {
    return first
  }
  return String(ALT_COMMENTS[(state.variant + 1) % ALT_COMMENTS.length])
}

const withTextVariant = (base: PatternComment, state: VariantState): PatternComment => {
  if (base.comment !== state.lastText) {
    state.lastText = base.comment
    return base
  }
  const comment = pickText(base.comment, state)
  state.lastText = comment
  return { ...base, comment }
}

export const nextVariant = (base: PatternComment, state: VariantState): PatternComment => {
  const signature = signatureOf(base)
  if (signature !== state.last) {
    const textComment = withTextVariant(base, state)
    state.last = signatureOf(textComment)
    return textComment
  }
  state.variant += 1
  const name = pickName(base.name, state.variant)
  const profileImage = pickIcon(base.profileImage, state.variant)
  const textComment = withTextVariant(base, state)
  const candidate = { ...textComment, displayName: name, name, profileImage }
  state.last = signatureOf(candidate)
  return candidate
}
