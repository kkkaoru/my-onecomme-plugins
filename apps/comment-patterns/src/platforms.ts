// Runs with bun.
export type PatternPlatform =
  | 'youtube'
  | 'twitch'
  | 'twicas'
  | 'niconama'
  | 'showroom'
  | 'mirrativ'
  | 'mixch'
  | 'bilibili'
  | 'tiktok'

export interface PlatformOption {
  readonly id: PatternPlatform
  readonly label: string
}

export const PLATFORMS: readonly PlatformOption[] = [
  { id: 'youtube', label: 'YouTube' },
  { id: 'twitch', label: 'Twitch' },
  { id: 'twicas', label: 'TwitCasting' },
  { id: 'niconama', label: 'ニコニコ' },
  { id: 'showroom', label: 'SHOWROOM' },
  { id: 'mirrativ', label: 'Mirrativ' },
  { id: 'mixch', label: 'MIXCHANNEL' },
  { id: 'bilibili', label: 'bilibili' },
  { id: 'tiktok', label: 'TikTok' },
]

export const DEFAULT_PLATFORM: PatternPlatform = 'youtube'

export const isPlatform = (value: string): value is PatternPlatform =>
  PLATFORMS.some((platform) => platform.id === value)
