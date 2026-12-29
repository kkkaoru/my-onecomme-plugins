// Runs with bun.
import { expect, test } from 'vitest'

import {
  errorMessage,
  readBody,
  readCommentList,
  readField,
  readIds,
  readString,
  safeJsonParse,
} from './plugin-input'

test('formats errors from Error and non-Error values', () => {
  expect.hasAssertions()
  expect([errorMessage(new Error('boom')), errorMessage('plain')]).toStrictEqual(['boom', 'plain'])
})

test('parses json and falls back to null', () => {
  expect.hasAssertions()
  expect([safeJsonParse('{"a":1}'), safeJsonParse('{')]).toStrictEqual([{ a: 1 }, null])
})

test('reads fields from objects only', () => {
  expect.hasAssertions()
  expect([
    readField({ a: 1 }, 'a'),
    readField({ a: 1 }, 'b'),
    readField(null, 'a'),
    readField('x', 'a'),
  ]).toStrictEqual([1, undefined, undefined, undefined])
})

test('reads request bodies from objects and json strings', () => {
  expect.hasAssertions()
  expect([readBody({ a: 1 }), readBody('{"b":2}'), readBody('{'), readBody(null)]).toStrictEqual([
    { a: 1 },
    { b: 2 },
    {},
    {},
  ])
})

test('reads strings and falls back to empty', () => {
  expect.hasAssertions()
  expect([
    readString({ n: 1, s: 'x' }, 's'),
    readString({ n: 1 }, 'n'),
    readString({}, 'missing'),
  ]).toStrictEqual(['x', '', ''])
})

test('reads ids from arrays, single id and defaults', () => {
  expect.hasAssertions()
  const patterns = [{ id: 'a' }, { id: 'b' }]
  expect([
    readIds({ ids: ['a', 2, 'b'] }, patterns),
    readIds({ id: 'a' }, patterns),
    readIds({}, patterns),
    readIds({ id: '' }, patterns),
  ]).toStrictEqual([['a', 'b'], ['a'], ['a', 'b'], ['a', 'b']])
})

test('reads comment lists from arrays and wrapped payloads', () => {
  expect.hasAssertions()
  expect([
    readCommentList(['a']),
    readCommentList({ comments: ['b'] }),
    readCommentList({ comments: 'x' }),
    readCommentList(null),
  ]).toStrictEqual([['a'], ['b'], [], []])
})
