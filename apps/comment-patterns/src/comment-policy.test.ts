// Runs with bun.
import { expect, test } from 'vitest'

import { isForbiddenComment } from './comment-policy'

test('rejects comments ending in desu and meta descriptions', () => {
  expect.hasAssertions()
  const cases = [
    'こんにちはです',
    '配信ありがとうです！',
    'リスナーです',
    'コメントです！',
    'メンバーバッジ (クラウン)',
    'モデレーターのコメントです',
    '<b>テスト</b>です',
    'ひらがなのリスナー名です',
    'lowercase English listener name',
  ]
  expect(cases.map((text) => isForbiddenComment(text))).toStrictEqual(cases.map(() => true))
})

test('allows natural comments and empty strings', () => {
  expect.hasAssertions()
  const cases = [
    '',
    'こんばんは！',
    '配信ありがとう！',
    'かわいい！',
    'スパチャで応援します！ ¥100',
    '<img class="gift-image" src="x" alt="ジュエル" /> 500',
  ]
  expect(cases.map((text) => isForbiddenComment(text))).toStrictEqual(cases.map(() => false))
})
