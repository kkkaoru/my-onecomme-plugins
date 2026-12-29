// Runs with bun.
// わんコメ本体の HTTP API を呼ぶ。送信結果は REST API のレスポンスにそのまま載せる。
import { createVariantState, nextVariant } from './comment-variants'
import { sendSystemComment } from './onecomme-system'
import type { CommentPattern } from './pattern-types'
import { PATTERNS, patternsForPlatform } from './patterns'
import { PLATFORMS } from './platforms'
import {
  API_BASE,
  MS_PER_SECOND,
  STATUS_BAD_REQUEST,
  STATUS_OK,
  STATUS_SERVER_ERROR,
} from './plugin-constants'
import { errorMessage, readField, readIds, readString, safeJsonParse } from './plugin-input'
import type { PluginResponse, SendResult } from './plugin-types'

type LogFn = (level: 'info' | 'error', event: string, message: string, data: unknown) => void

const variantState = createVariantState()

const fetchServices = async (): Promise<readonly unknown[]> => {
  const response = await fetch(`${API_BASE}/services`)
  if (!response.ok) {
    return []
  }
  const data: unknown = await response.json()
  return Array.isArray(data) ? data : []
}

export const resolveServiceId = async (requested: string, saved: string): Promise<string> => {
  if (requested !== '') {
    return requested
  }
  if (saved !== '') {
    return saved
  }
  const services = await fetchServices()
  const id = readField(services[0], 'id')
  return typeof id === 'string' ? id : ''
}

const sendComment = async (
  serviceId: string,
  comment: unknown,
): Promise<{ readonly body: unknown; readonly ok: boolean; readonly status: number }> => {
  const response = await fetch(`${API_BASE}/comments`, {
    body: JSON.stringify({ comment, service: { id: serviceId } }),
    headers: { 'content-type': 'application/json' },
    method: 'POST',
  })
  const text = await response.text()
  const parsed = safeJsonParse(text)
  return { body: parsed ?? text, ok: response.ok, status: response.status }
}

export const sendPattern = async (
  pattern: CommentPattern,
  serviceId: string,
): Promise<SendResult> => {
  const stamp = Date.now()
  const base = {
    ...pattern.comment,
    id: `${pattern.comment.id}-${stamp}`,
    userId: `${pattern.comment.userId}-${stamp}`,
  }
  const comment = nextVariant(base, variantState)
  try {
    const result = pattern.system
      ? await sendSystemComment(serviceId, comment)
      : await sendComment(serviceId, comment)
    return { id: pattern.id, ok: result.ok, response: result.body, status: result.status }
  } catch (error) {
    return { error: errorMessage(error), id: pattern.id, ok: false }
  }
}

const sendById = (id: string, serviceId: string): Promise<SendResult> => {
  const pattern = PATTERNS.find((item) => item.id === id)
  return pattern === undefined
    ? Promise.resolve({ error: 'unknown pattern', id, ok: false })
    : sendPattern(pattern, serviceId)
}

export const sendPatterns = async (
  body: Record<string, unknown>,
  savedServiceId: string,
  log: LogFn,
  defaultPatterns: readonly CommentPattern[] = PATTERNS,
): Promise<PluginResponse> => {
  const serviceId = await resolveServiceId(readString(body, 'serviceId'), savedServiceId)
  if (serviceId === '') {
    return { code: STATUS_BAD_REQUEST, response: { error: 'service not found', ok: false } }
  }
  const results = await Promise.all(
    readIds(body, defaultPatterns).map((id) => sendById(id, serviceId)),
  )
  for (const result of results) {
    log(
      result.ok ? 'info' : 'error',
      'send',
      `${result.id}: ${result.ok ? 'ok' : 'failed'}`,
      result,
    )
  }
  return {
    code: STATUS_OK,
    response: { ok: results.every((result) => result.ok), results, serviceId },
  }
}

export const sendCustom = async (
  body: Record<string, unknown>,
  savedServiceId: string,
  log: LogFn,
): Promise<PluginResponse> => {
  const { comment } = body
  if (typeof comment !== 'object' || comment === null) {
    return { code: STATUS_BAD_REQUEST, response: { error: 'comment object required', ok: false } }
  }
  const serviceId = await resolveServiceId(readString(body, 'serviceId'), savedServiceId)
  if (serviceId === '') {
    return { code: STATUS_BAD_REQUEST, response: { error: 'service not found', ok: false } }
  }
  try {
    const result = await sendComment(serviceId, comment)
    log(result.ok ? 'info' : 'error', 'send-custom', result.ok ? 'sent' : 'failed', result)
    return { code: STATUS_OK, response: { ok: result.ok, result, serviceId } }
  } catch (error) {
    const message = errorMessage(error)
    log('error', 'send-custom', message, null)
    return { code: STATUS_SERVER_ERROR, response: { error: message, ok: false } }
  }
}

export interface StateSnapshot {
  readonly autoMode: boolean
  readonly commentsPerSecond: number
  readonly logCount: number
  readonly platform: string
  readonly receivedCount: number
  readonly serviceId: string
}

export const readState = async (snapshot: StateSnapshot): Promise<unknown> => {
  const base = {
    autoMode: snapshot.autoMode,
    commentsPerSecond: snapshot.commentsPerSecond,
    intervalMs: Math.round(MS_PER_SECOND / snapshot.commentsPerSecond),
    logCount: snapshot.logCount,
    platform: snapshot.platform,
    platforms: PLATFORMS,
    receivedCount: snapshot.receivedCount,
    serviceId: snapshot.serviceId,
    varietyCount: patternsForPlatform(snapshot.platform).length,
  }
  try {
    const services = await fetchServices()
    return { ...base, apiReachable: true, services }
  } catch (error) {
    return { ...base, apiReachable: false, error: errorMessage(error), services: [] }
  }
}
