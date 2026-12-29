// Runs with bun.
// コメント本文として不自然なメタ説明・禁止表現を判定する。
const ENDS_WITH_DESU = /です[。．.!！?？…♪\s]*$/u

const FORBIDDEN_FRAGMENTS: readonly string[] = [
  'リスナーです',
  'コメントです',
  'メンバーバッジ',
  'のコメント',
  'のリスナー',
  'バッジ',
  'アイコン',
  '文字数',
  'パターン',
  'テストコメント',
  'サンプルコメント',
  'システムメッセージ',
  '別枠',
  '全オプション',
  '保留',
  '承認',
  '非表示',
  '翻訳コメント',
  'ハンドル名',
  '元のユーザー',
  '読み上げ用',
  '初見',
  'リピーター',
  'サポーター',
  'モデレーター',
  '配信者',
  'listener name',
  'comment text',
  'member badge',
]

const stripTags = (text: string): string => text.replaceAll(/<[^>]*>/gu, ' ').trim()

export const isForbiddenComment = (text: string): boolean => {
  const plain = stripTags(text)
  if (plain === '') {
    return false
  }
  if (ENDS_WITH_DESU.test(plain)) {
    return true
  }
  const lowered = plain.toLowerCase()
  return FORBIDDEN_FRAGMENTS.some((fragment) => lowered.includes(fragment))
}
