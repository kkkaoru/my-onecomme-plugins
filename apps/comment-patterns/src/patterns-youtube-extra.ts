// Runs with bun.
import { pattern, svgImage } from './pattern-builder'
import type { CommentPattern } from './pattern-types'

export const YOUTUBE_EXTRA_PATTERNS: readonly CommentPattern[] = [
  pattern({
    category: 'special',
    description: 'autoModerated: モデレーター確認待ち',
    id: 'moderation-held',
    label: '保留中コメント',
    patch: {
      autoModerated: true,
      comment: 'こんばんは、みなさん！',
    },
  }),
  pattern({
    category: 'special',
    description: 'approvedAfterAutoModeration: 保留後に承認',
    id: 'moderation-approved',
    label: '保留後承認コメント',
    patch: {
      approvedAfterAutoModeration: true,
      comment: '配信楽しみにしてたよ！',
    },
  }),
  pattern({
    category: 'special',
    description: 'commentVisible: false (NG/価格フィルタなど)',
    id: 'moderation-hidden',
    label: '非表示コメント',
    patch: {
      comment: 'ないしょの応援メッセージ',
      commentVisible: false,
    },
  }),
  pattern({
    category: 'basic',
    description: 'translated / 翻訳付きコメント',
    id: 'translated',
    label: '翻訳コメント',
    patch: {
      comment:
        '<span class="origin">こんにちは</span><br><span class="t"><span class="par">(</span>Hello<span class="par">)</span></span>',
      translated: 'Hello',
    },
  }),
  pattern({
    category: 'special',
    description: 'system: 削除通知',
    id: 'system-notice-deleted',
    label: '削除通知 (システム)',
    patch: {
      comment: 'コメントはモデレーターにより削除されました',
      displayName: '',
      name: 'Remove',
      profileImage: '',
    },
    system: true,
  }),
  pattern({
    category: 'special',
    description: 'system: タイムアウト通知',
    id: 'system-notice-timeout',
    label: 'タイムアウト通知 (システム)',
    patch: {
      comment: 'コメントはモデレーターによりタイムアウトしました',
      displayName: '',
      name: 'Timeout',
      profileImage: '',
    },
    system: true,
  }),
  pattern({
    category: 'special',
    description: 'system: 保留通知',
    id: 'system-notice-held',
    label: '保留通知 (システム)',
    patch: {
      comment: 'コメントはモデレーターにより保留されました',
      displayName: '',
      name: 'Pending',
      profileImage: '',
    },
    system: true,
  }),
  pattern({
    category: 'basic',
    description: 'screenName: YouTube の @ハンドル',
    id: 'youtube-handle',
    label: 'YouTube ハンドル',
    patch: {
      comment: 'はじめまして！',
      displayName: '@youtube_handle',
      name: '@youtube_handle',
      screenName: '@youtube_handle',
    },
  }),
  pattern({
    category: 'attribute',
    description: 'originalUser / originalProfileImage: 加工前のユーザー情報',
    id: 'youtube-original-user',
    label: '元のユーザー情報',
    patch: {
      comment: 'こんにちは！',
      displayName: '表示名',
      name: '表示名',
      originalProfileImage: svgImage('元', '#455a64'),
      originalUser: { name: '元の名前', profileImage: svgImage('元', '#455a64') },
    },
  }),
  pattern({
    category: 'attribute',
    description: 'speechText: 読み上げ用の本文',
    id: 'youtube-speech-text',
    label: '読み上げテキスト',
    patch: {
      comment: 'よろしくお願いします！',
      speechText: 'よみあげよう',
    },
  }),
  pattern({
    category: 'attribute',
    description: 'anonymity: 匿名ユーザー',
    id: 'youtube-anonymous',
    label: '匿名ユーザー',
    patch: {
      anonymity: true,
      comment: 'こんにちは！',
      displayName: 'User Anonymous',
      meta: { anonymity: true },
      name: 'User Anonymous',
    },
  }),
]
