// Runs with bun.
import { expect, test } from 'vitest'

import { FLOW_COMMENT_UID } from './uid'

test('exposes the OneComme plugin uid', () => {
  expect.hasAssertions()
  expect(FLOW_COMMENT_UID).toBe('com.example.my-onecomme-plugins.flow-comment')
})
