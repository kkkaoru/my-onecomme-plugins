// @vitest-environment happy-dom
// Runs with bun.
import { createRoot } from 'react-dom/client'
import { expect, test } from 'vitest'

import { createLaneAllocator } from '../motion/flow'
import { sanitizeConfig } from '../settings/config'
import { removeItem } from './items'
import type { FlowItem, FlowState } from './types'

test('ignores removing an item that is not in the flow', () => {
  expect.hasAssertions()
  const state: FlowState = {
    allocateLane: createLaneAllocator(1, () => 0),
    config: sanitizeConfig({}),
    containerHeightPx: 0,
    containerWidthPx: 0,
    destroyed: false,
    formatLabel: (label) => label.kind,
    geometry: null,
    items: [],
    pending: [],
    root: document.createElement('div'),
  }
  const item: FlowItem = {
    comment: { html: 'a', id: '1', name: 'n' },
    durationMs: 1,
    element: document.createElement('div'),
    from: 0,
    host: document.createElement('div'),
    lane: 0,
    root: createRoot(document.createElement('div')),
    startedAt: 0,
    to: 0,
  }
  removeItem(state, item)
  expect(state.items).toStrictEqual([])
})
