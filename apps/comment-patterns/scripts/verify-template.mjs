/* eslint-disable vitest/require-hook -- これはテストではなく単体のスクリプト */
// Runs with bun.
// 既定テーマ (basic) の実際のテンプレート挙動を Playwright で確認する。
// 前提: わんコメが localhost:11180 で起動し、comment-patterns プラグインが有効。
import assert from 'node:assert/strict'

import { chromium } from 'playwright'

import { EXPECTED_EXTRA, inspectExtra } from './template-checks-extra.mjs'
import { EXPECTED, inspectTemplate } from './template-checks.mjs'

const PLUGIN_UID = 'com.example.my-onecomme-plugins.comment-patterns'
const API_BASE = 'http://localhost:11180'
const PLUGIN_URL = `${API_BASE}/api/plugins/${PLUGIN_UID}`
const TEMPLATE_URL = `${API_BASE}/templates/preset/basic/index.html`
const STATUS_OK = 200
const MIN_COMMENTS = 90
const WAIT_MS = 30_000

const clearComments = async () => {
  const response = await fetch(`${API_BASE}/api/comments`, { method: 'DELETE' })
  assert.equal(response.ok, true)
}

const fetchAllPatternIds = async () => {
  const response = await fetch(`${PLUGIN_URL}?action=patterns`)
  const payload = await response.json()
  assert.equal(payload.code, STATUS_OK)
  return payload.response.patterns.map((pattern) => pattern.id)
}

const sendAllPatterns = async () => {
  const ids = await fetchAllPatternIds()
  const response = await fetch(`${PLUGIN_URL}?action=send`, {
    body: JSON.stringify({ ids }),
    headers: { 'content-type': 'application/json' },
    method: 'POST',
  })
  const payload = await response.json()
  assert.equal(payload.code, STATUS_OK)
  assert.equal(payload.response.ok, true)
  return payload.response.results.length
}

const sendMarker = async () => {
  const marker = `verify-marker-${Date.now()}`
  const response = await fetch(`${PLUGIN_URL}?action=send-custom`, {
    body: JSON.stringify({
      comment: {
        comment: marker,
        id: marker,
        isMember: false,
        name: 'Verify Marker',
        userId: marker,
      },
    }),
    headers: { 'content-type': 'application/json' },
    method: 'POST',
  })
  const payload = await response.json()
  assert.equal(payload.code, STATUS_OK)
  assert.equal(payload.response.ok, true)
  return marker
}

const waitForComment = (page, text, minimum = 1) =>
  page.waitForFunction(
    ({ minimumCount, markerText }) =>
      document.querySelectorAll('.comment').length >= minimumCount &&
      [...document.querySelectorAll('.comment-text')].some((element) =>
        element.textContent.includes(markerText),
      ),
    { markerText: text, minimumCount: minimum },
    { timeout: WAIT_MS },
  )

const verifyRemoval = async (page) => {
  const removalMarker = await sendMarker()
  await waitForComment(page, removalMarker, 1)
  await clearComments()
  await page.waitForFunction(() => document.querySelectorAll('.comment').length === 0, null, {
    timeout: WAIT_MS,
  })
  assert.equal(await page.locator('.comment').count(), 0)
}

const assertChecks = (result, sent) => {
  assert.ok(result.count >= Math.max(sent, MIN_COMMENTS), `comments: ${result.count}`)
  for (const [key, expected] of [...EXPECTED, ...EXPECTED_EXTRA]) {
    assert.equal(result[key], expected, `${key}: ${JSON.stringify(result[key])}`)
  }
}

const main = async () => {
  const browser = await chromium.launch()
  try {
    const page = await browser.newPage({ viewport: { height: 900, width: 800 } })
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.goto(TEMPLATE_URL, { waitUntil: 'networkidle' })
    await page.waitForFunction(() => typeof OneSDK !== 'undefined' && OneSDK.connected, null, {
      timeout: WAIT_MS,
    })
    await clearComments()
    const sent = await sendAllPatterns()
    const marker = await sendMarker()
    await waitForComment(page, marker, MIN_COMMENTS)
    const result = {
      ...(await inspectTemplate(page)),
      ...(await inspectExtra(page)),
    }
    assert.deepEqual(errors, [])
    assertChecks(result, sent)

    await verifyRemoval(page)
    console.log(JSON.stringify({ removed: true, sent, template: TEMPLATE_URL, result }, null, 2))
  } finally {
    await browser.close()
  }
}

const run = async () => {
  try {
    await main()
  } catch (error) {
    console.error(error)
    process.exitCode = 1
  }
}

void run()
