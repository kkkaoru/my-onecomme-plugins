// Runs with bun.
import type { AutoMode } from './auto-mode'
import { DEFAULT_PLATFORM, isPlatform } from './platforms'
import type { PatternPlatform } from './platforms'
import {
  MAX_COMMENTS_PER_SECOND,
  MIN_COMMENTS_PER_SECOND,
  MS_PER_SECOND,
  STATUS_BAD_REQUEST,
  STATUS_OK,
} from './plugin-constants'
import { readString } from './plugin-input'
import type { OneCommeStore, PluginResponse } from './plugin-types'

type Log = (level: 'info' | 'error', event: string, message: string, data: unknown) => void

export interface SettingsState {
  commentsPerSecond: number
  platform: string
  serviceId: string
  readonly store: OneCommeStore | null
}

export const readCommentsPerSecond = (value: unknown, fallback: number): number => {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return fallback
  }
  return Math.min(MAX_COMMENTS_PER_SECOND, Math.max(MIN_COMMENTS_PER_SECOND, Math.round(value)))
}

export const intervalMsFor = (commentsPerSecond: number): number =>
  Math.round(MS_PER_SECOND / commentsPerSecond)

export { DEFAULT_PLATFORM } from './platforms'
export { createLlmController } from './plugin-llm'

export const readPlatform = (
  value: unknown,
  fallback: PatternPlatform = DEFAULT_PLATFORM,
): PatternPlatform => {
  if (typeof value !== 'string' || !isPlatform(value)) {
    return fallback
  }
  return value
}

export const saveService = (
  state: SettingsState,
  body: Record<string, unknown>,
  log: Log,
): PluginResponse => {
  const serviceId = readString(body, 'serviceId')
  if (serviceId === '') {
    return { code: STATUS_BAD_REQUEST, response: { error: 'serviceId required', ok: false } }
  }
  state.serviceId = serviceId
  state.store?.set('serviceId', serviceId)
  log('info', 'service', serviceId, null)
  return { code: STATUS_OK, response: { ok: true, serviceId } }
}

export const savePlatform = (
  state: SettingsState,
  body: Record<string, unknown>,
  log: Log,
): PluginResponse => {
  const { platform } = body
  if (typeof platform !== 'string' || !isPlatform(platform)) {
    return { code: STATUS_BAD_REQUEST, response: { error: 'invalid platform', ok: false } }
  }
  state.platform = platform
  state.store?.set('platform', platform)
  log('info', 'platform', platform, null)
  return { code: STATUS_OK, response: { ok: true, platform } }
}

export const saveAutoMode = async (
  state: SettingsState,
  autoMode: AutoMode,
  body: Record<string, unknown>,
): Promise<PluginResponse> => {
  const commentsPerSecond = readCommentsPerSecond(
    body['commentsPerSecond'],
    state.commentsPerSecond,
  )
  state.commentsPerSecond = commentsPerSecond
  state.store?.set('commentsPerSecond', commentsPerSecond)
  autoMode.setIntervalMs(intervalMsFor(commentsPerSecond))
  const { enabled } = body
  if (typeof enabled === 'boolean') {
    state.store?.set('autoMode', enabled)
    await autoMode.setEnabled(enabled)
  }
  return {
    code: STATUS_OK,
    response: {
      autoMode: autoMode.isEnabled(),
      commentsPerSecond,
      intervalMs: intervalMsFor(commentsPerSecond),
    },
  }
}
