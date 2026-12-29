// Runs with bun.
const svgData = (body: string): string =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64">${body}</svg>`,
  )}`

export const svgImage = (text: string, color: string): string =>
  svgData(
    `<rect width="64" height="64" rx="32" fill="${color}"/><text x="32" y="44" font-size="34" font-family="sans-serif" fill="#fff" text-anchor="middle">${text}</text>`,
  )

const catAvatar = (background: string): string =>
  svgData(
    `<rect width="64" height="64" rx="32" fill="${background}"/><polygon points="14,26 20,10 30,20" fill="#fff"/><polygon points="50,26 44,10 34,20" fill="#fff"/><circle cx="32" cy="34" r="18" fill="#fff"/><circle cx="25" cy="31" r="3" fill="#3e2723"/><circle cx="39" cy="31" r="3" fill="#3e2723"/><path d="M28 39 Q32 43 36 39" stroke="#3e2723" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M10 34 H20 M10 40 H20 M44 34 H54 M44 40 H54" stroke="#3e2723" stroke-width="2" stroke-linecap="round"/>`,
  )

const flowerAvatar = (background: string): string =>
  svgData(
    `<rect width="64" height="64" rx="32" fill="${background}"/><circle cx="32" cy="18" r="10" fill="#ffd54f"/><circle cx="46" cy="28" r="10" fill="#ffd54f"/><circle cx="41" cy="44" r="10" fill="#ffd54f"/><circle cx="23" cy="44" r="10" fill="#ffd54f"/><circle cx="18" cy="28" r="10" fill="#ffd54f"/><circle cx="32" cy="32" r="8" fill="#fff"/>`,
  )

const starAvatar = (background: string): string =>
  svgData(
    `<rect width="64" height="64" rx="32" fill="${background}"/><polygon points="32,10 37,24 52,25 40,35 44,50 32,42 20,50 24,35 12,25 27,24" fill="#ffd54f"/><circle cx="14" cy="16" r="3" fill="#fff"/><circle cx="50" cy="14" r="2" fill="#fff"/><circle cx="52" cy="48" r="3" fill="#fff"/>`,
  )

const waveAvatar = (background: string): string =>
  svgData(
    `<rect width="64" height="64" rx="32" fill="${background}"/><path d="M0 40 Q16 26 32 40 T64 40 V64 H0 Z" fill="#4fc3f7"/><path d="M0 50 Q16 38 32 50 T64 50 V64 H0 Z" fill="#0288d1"/><circle cx="46" cy="18" r="8" fill="#fff59d"/>`,
  )

const faceAvatar = (background: string): string =>
  svgData(
    `<rect width="64" height="64" rx="32" fill="${background}"/><circle cx="23" cy="26" r="4" fill="#1f2933"/><circle cx="41" cy="26" r="4" fill="#1f2933"/><path d="M20 38 Q32 50 44 38" stroke="#1f2933" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  )

const photoAvatar = (): string =>
  svgData(
    '<rect width="64" height="64" rx="32" fill="#90caf9"/><circle cx="46" cy="18" r="8" fill="#fff59d"/><path d="M0 52 L22 28 L38 46 L48 36 L64 52 L64 64 L0 64 Z" fill="#2e7d32"/><path d="M0 58 L16 44 L30 58 L44 46 L64 58 L64 64 L0 64 Z" fill="#1b5e20"/>',
  )

export const AVATAR_VARIANTS: readonly string[] = [
  faceAvatar('#e91e63'),
  photoAvatar(),
  catAvatar('#ff9800'),
  flowerAvatar('#9c27b0'),
  starAvatar('#3f51b5'),
  waveAvatar('#0d47a1'),
]

const badgeBackground = (color: string): string =>
  `<circle cx="32" cy="32" r="32" fill="${color}"/>`

export const MEMBER_BADGE = svgData(
  `${badgeBackground('#2ba640')}<path d="M14 42 L12 22 L24 31 L32 16 L40 31 L52 22 L50 42 Z" fill="#ffd54f"/><rect x="14" y="44" width="36" height="5" rx="2" fill="#ffd54f"/>`,
)

export const MEMBER_BADGE_HEART = svgData(
  `${badgeBackground('#2ba640')}<path d="M32 48 C18 38 14 31 14 25 C14 19 18 15 23 15 C27 15 30 17 32 21 C34 17 37 15 41 15 C46 15 50 19 50 25 C50 31 46 38 32 48 Z" fill="#ff8a9b"/>`,
)

export const MEMBER_BADGE_STAR = svgData(
  `${badgeBackground('#2ba640')}<polygon points="32,12 38,26 53,27 41,37 45,52 32,44 19,52 23,37 11,27 26,26" fill="#ffd54f"/>`,
)

export const MEMBER_BADGE_SHIELD = svgData(
  `${badgeBackground('#2ba640')}<path d="M32 12 L50 19 V32 C50 43 42 51 32 55 C22 51 14 43 14 32 V19 Z" fill="#e3f2fd"/><path d="M22 32 L29 39 L43 24" stroke="#2ba640" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
)

export const SUPPORTER_BADGE = svgData(
  `${badgeBackground('#e91e63')}<circle cx="32" cy="27" r="13" fill="#ffd54f"/><path d="M24 38 L18 55 L32 48 L46 55 L40 38 Z" fill="#fff"/>`,
)

export const VERIFIED_BADGE = svgData(
  `${badgeBackground('#1e88e5')}<path d="M19 33 L28 42 L46 22" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
)

export const MODERATOR_BADGE = svgData(
  `${badgeBackground('#607d8b')}<circle cx="32" cy="32" r="13" fill="none" stroke="#fff" stroke-width="5"/><path d="M32 12 V20 M32 44 V52 M12 32 H20 M44 32 H52 M18 18 L24 24 M40 40 L46 46 M46 18 L40 24 M24 40 L18 46" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
)

export const OWNER_BADGE = svgData(
  `${badgeBackground('#7b1fa2')}<path d="M14 42 L12 22 L24 31 L32 16 L40 31 L52 22 L50 42 Z" fill="#ffd54f"/><circle cx="32" cy="16" r="4" fill="#fff"/><circle cx="12" cy="22" r="3" fill="#fff"/><circle cx="52" cy="22" r="3" fill="#fff"/>`,
)

export const GIFT_IMAGE = svgData(
  '<rect x="10" y="26" width="44" height="28" rx="3" fill="#c62828"/><rect x="10" y="20" width="44" height="10" rx="3" fill="#e53935"/><rect x="28" y="20" width="8" height="34" fill="#ffd54f"/><path d="M32 20 C24 8 12 10 16 18 C18 22 26 21 32 20 Z M32 20 C40 8 52 10 48 18 C46 22 38 21 32 20 Z" fill="#ffd54f"/>',
)

const gem = (color: string, shine: string): string =>
  svgData(
    `<polygon points="32,8 52,22 45,52 19,52 12,22" fill="${color}"/><polygon points="32,8 42,22 32,34 22,22" fill="${shine}"/><polygon points="12,22 22,22 19,52" fill="${color}" opacity="0.75"/><polygon points="52,22 42,22 45,52" fill="${color}" opacity="0.75"/>`,
  )

export const JEWEL_IMAGES: readonly string[] = [
  gem('#1e88e5', '#90caf9'),
  gem('#e53935', '#ffcdd2'),
  gem('#43a047', '#c8e6c9'),
  gem('#3949ab', '#c5cae9'),
  gem('#fb8c00', '#ffe0b2'),
]

export const STAMP_IMAGE = svgData(
  `${badgeBackground('#ff9800')}<polygon points="32,12 38,26 53,27 41,37 45,52 32,44 19,52 23,37 11,27 26,26" fill="#fff"/>`,
)

export const EMOTE_IMAGE = svgData(
  `${badgeBackground('#ffb300')}<circle cx="23" cy="26" r="4" fill="#3e2723"/><circle cx="41" cy="26" r="4" fill="#3e2723"/><path d="M20 38 Q32 50 44 38" stroke="#3e2723" stroke-width="4" fill="none" stroke-linecap="round"/>`,
)

export const SUPER_STICKER_IMAGE = svgData(
  `${badgeBackground('#00bfa5')}<circle cx="32" cy="27" r="14" fill="#ffd54f"/><path d="M24 40 L18 56 L32 49 L46 56 L40 40 Z" fill="#fff"/><polygon points="32,19 35,25 42,26 37,31 38,38 32,35 26,38 27,31 22,26 29,25" fill="#00bfa5"/>`,
)

export const MEMBER_BADGES = [{ label: 'メンバー', url: MEMBER_BADGE }]

export const superChatColors = (background: string): Readonly<Record<string, string>> => ({
  authorNameTextColor: 'rgb(255, 255, 255)',
  bodyBackgroundColor: background,
  bodyTextColor: 'rgb(255, 255, 255)',
  headerBackgroundColor: background,
  headerTextColor: 'rgb(255, 255, 255)',
})

export const LISTENER_NAMES: readonly string[] = [
  'みなと',
  'そらまめ',
  'かえで',
  'ゆず',
  'れん',
  'あおい',
  'ミナト',
  'ソラ',
  '湊',
  '楓',
  'Mia',
  'Yuki',
  'Alex',
  'Haru',
  'Kai',
  'Sora',
  'Noa',
  'Leo',
]

const HASH_MULTIPLIER = 31
const HASH_MODULO = 100_000
const MISSING_INDEX = -1

const nameHash = (name: string): number => {
  const hash = { value: 0 }
  for (const char of name) {
    hash.value = (hash.value * HASH_MULTIPLIER + Number(char.codePointAt(0))) % HASH_MODULO
  }
  return hash.value
}

export const avatarForName = (name: string): string => {
  const index = LISTENER_NAMES.indexOf(name)
  const variant =
    index === MISSING_INDEX
      ? nameHash(name) % AVATAR_VARIANTS.length
      : index % AVATAR_VARIANTS.length
  return String(AVATAR_VARIANTS[variant])
}
