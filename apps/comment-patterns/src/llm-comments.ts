// Runs with bun.
// ローカルの小型 LLM (OpenAI 互換 API) でコメント本文を生成する任意機能。
import { isForbiddenComment } from './comment-policy'
import { readField } from './plugin-input'

export type CommentLanguage = 'ja' | 'en' | 'ko' | 'es'

export interface GenerateOptions {
  readonly fetchImpl?: typeof fetch
  readonly random?: () => number
}

const JA_THRESHOLD = 0.85
const EN_THRESHOLD = 0.9
const KO_THRESHOLD = 0.95
const MAX_COMMENT_LENGTH = 80
const TIMEOUT_MS = 8000
const JAPANESE_PATTERN = /[\u3040-\u30FF\u4E00-\u9FFF]/u

const SYSTEM_PROMPTS: Readonly<Record<CommentLanguage, string>> = {
  en: 'You are a viewer in a live stream. Write a short reaction to the stream in English. Do not describe comment metadata or state, and do not mention badges or listener names. Output only the comment.',
  es: 'Eres un espectador en una transmisión en vivo. Responde solo con un comentario corto y natural en español. No describas metadatos ni estados del comentario. Sin explicaciones ni comillas.',
  ja: 'あなたは日本語のライブ配信の視聴者です。20文字以内の自然で短い感想を1つだけ出力してください。文末を「です」にしない。コメントの状態や属性（リスナー、コメント、バッジ、アイコン、文字数、保留など）を説明する文を書かない。説明や引用符、番号は不要です。必ず日本語で書いてください。',
  ko: '당신은 라이브 방송의 시청자입니다. 짧고 자연스러운 한국어 댓글 하나만 출력하세요. 댓글의 상태나 메타 정보를 설명하지 마세요. 설명이나 따옴표는 쓰지 마세요.',
}

const USER_PROMPTS: Readonly<Record<CommentLanguage, string>> = {
  en: 'Write a short reaction to the stream.',
  es: 'Dile algo corto al streamer.',
  ja: '配信への短いコメントを1つ。',
  ko: '방송에 짧은 댓글 하나.',
}

const JA_FALLBACKS: readonly string[] = [
  'こんにちは！',
  '配信ありがとう！',
  'たのしい配信ですね',
  'おつかれさま！',
]

export const pickLanguage = (random: () => number = Math.random): CommentLanguage => {
  const value = random()
  if (value < JA_THRESHOLD) {
    return 'ja'
  }
  if (value < EN_THRESHOLD) {
    return 'en'
  }
  if (value < KO_THRESHOLD) {
    return 'ko'
  }
  return 'es'
}

const sanitizeText = (text: string): string => {
  const line = text
    .split('\n')
    .map((part) => part.trim())
    .find((part) => part !== '')
  if (line === undefined) {
    return ''
  }
  return line
    .replace(/^\d+[.、)]\s*/u, '')
    .replace(/^["'`「『*]+/u, '')
    .replace(/["'`」』*]+$/u, '')
    .trim()
    .slice(0, MAX_COMMENT_LENGTH)
}

const readContent = (payload: unknown): string => {
  const choices = readField(payload, 'choices')
  if (!Array.isArray(choices)) {
    return ''
  }
  const message = readField(choices[0], 'message')
  const content = readField(message, 'content')
  return typeof content === 'string' ? content : ''
}

const fallbackJapanese = (random: () => number): string =>
  String(JA_FALLBACKS[Math.floor(random() * JA_FALLBACKS.length)])

export const generateCommentText = async (
  endpoint: string,
  options: GenerateOptions = {},
): Promise<string | null> => {
  const random = options.random ?? Math.random
  const fetchImpl = options.fetchImpl ?? fetch
  const language = pickLanguage(random)
  const url = `${endpoint.replace(/\/$/u, '')}/v1/chat/completions`
  try {
    const response = await fetchImpl(url, {
      body: JSON.stringify({
        max_tokens: 48,
        messages: [
          { content: SYSTEM_PROMPTS[language], role: 'system' },
          { content: USER_PROMPTS[language], role: 'user' },
        ],
        model: 'qwen2.5-0.5b-instruct',
        temperature: 0.9,
      }),
      headers: { 'content-type': 'application/json' },
      method: 'POST',
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!response.ok) {
      return null
    }
    const payload: unknown = await response.json()
    const text = sanitizeText(readContent(payload))
    if (text === '' || isForbiddenComment(text)) {
      return null
    }
    if (language === 'ja' && !JAPANESE_PATTERN.test(text)) {
      return fallbackJapanese(random)
    }
    return text
  } catch {
    return null
  }
}
