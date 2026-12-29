// Runs with bun.
import { pattern } from './pattern-builder'
import type { CommentPattern } from './pattern-types'

export const NAME_PATTERNS: readonly CommentPattern[] = [
  pattern({
    category: 'name',
    description: 'ひらがなのリスナー名',
    id: 'name-hiragana',
    label: 'リスナー名 ひらがな',
    patch: { comment: 'こんばんは！', displayName: 'みなと', name: 'みなと' },
  }),
  pattern({
    category: 'name',
    description: 'カタカナのリスナー名',
    id: 'name-katakana',
    label: 'リスナー名 カタカナ',
    patch: { comment: '配信ありがとう！', displayName: 'ミナト', name: 'ミナト' },
  }),
  pattern({
    category: 'name',
    description: '漢字のリスナー名',
    id: 'name-kanji',
    label: 'リスナー名 漢字',
    patch: { comment: 'たのしい配信だね', displayName: '湊', name: '湊' },
  }),
  pattern({
    category: 'name',
    description: '英語の小文字リスナー名',
    id: 'name-english-lower',
    label: 'リスナー名 英語 (lower)',
    patch: { comment: 'hello! nice stream!', displayName: 'mia', name: 'mia' },
  }),
  pattern({
    category: 'name',
    description: '英語の先頭大文字リスナー名',
    id: 'name-english-title',
    label: 'リスナー名 英語 (Title)',
    patch: { comment: 'Great show!', displayName: 'Mia', name: 'Mia' },
  }),
  pattern({
    category: 'name',
    description: '英語のフルネーム',
    id: 'name-english-full',
    label: 'リスナー名 英語 (フルネーム)',
    patch: {
      comment: 'Love the stream!',
      displayName: 'Alex Rivera',
      name: 'Alex Rivera',
    },
  }),
  pattern({
    category: 'name',
    description: '日本語と英語の混在リスナー名',
    id: 'name-mixed',
    label: 'リスナー名 日英混在',
    patch: {
      comment: 'Hello! みなさん！',
      displayName: 'Mia（みあ）',
      name: 'Mia（みあ）',
    },
  }),
]
