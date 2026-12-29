/* eslint-disable max-lines -- OneComme プラグイン入口の配線 */
/* eslint-disable import/max-dependencies -- OneComme プラグイン入口の配線 */
/* eslint-disable import/no-nodejs-modules -- OneComme プラグインは Node で動く */
// Runs with bun.
// OneComme plugin entry. Built to CommonJS: the app requires module.exports to
// be the plugin object itself.
import { spawn } from 'node:child_process'
import { homedir } from 'node:os'
import path from 'node:path'

import { version } from '../package.json' with { type: 'json' }
import { createAutoMode } from './auto-mode'
import { createLogBuffer } from './debug-log'
import { createModelManager } from './model-manager'
import type { ManagedProcess } from './model-manager'
import { readState, sendCustom, sendPatterns } from './onecomme-api'
import { PATTERNS, patternsForPlatform } from './patterns'
import {
  DEFAULT_COMMENTS_PER_SECOND,
  MAX_LOG_ENTRIES,
  STATUS_NOT_FOUND,
  STATUS_OK,
} from './plugin-constants'
import { onCommentsEvent } from './plugin-events'
import { readBody } from './plugin-input'
import {
  createLlmController,
  DEFAULT_PLATFORM,
  intervalMsFor,
  readCommentsPerSecond,
  readPlatform,
  saveAutoMode,
  savePlatform,
  saveService,
} from './plugin-settings'
import type { OneCommeStore, PluginContext, PluginRequest, PluginResponse } from './plugin-types'

const UID = 'com.example.my-onecomme-plugins.comment-patterns'

interface PluginState {
  commentsPerSecond: number
  readonly log: ReturnType<typeof createLogBuffer>
  platform: string
  receivedCount: number
  serviceId: string
  store: OneCommeStore | null
}

const state: PluginState = {
  commentsPerSecond: DEFAULT_COMMENTS_PER_SECOND,
  log: createLogBuffer(MAX_LOG_ENTRIES),
  platform: DEFAULT_PLATFORM,
  receivedCount: 0,
  serviceId: '',
  store: null,
}

const logEntry = (
  level: 'info' | 'error',
  event: string,
  message: string,
  data: unknown = null,
): void => {
  state.log.add({ data, event, level, message, time: new Date().toISOString() })
  console[level](`[comment-patterns] ${event}: ${message}`)
}

const autoMode = createAutoMode({
  getPatternIds: () => patternsForPlatform(state.platform).map((pattern) => pattern.id),
  intervalMs: intervalMsFor(state.commentsPerSecond),
  log: (message, data) => {
    logEntry('info', 'auto', message, data)
  },
  onSendNext: (id) => sendPatterns({ ids: [id] }, state.serviceId, logEntry),
})

const llm = createLlmController({ log: logEntry })
const models = createModelManager({
  fetchImpl: (input: string, init?: RequestInit): Promise<Response> => fetch(input, init),
  killImpl: (pid: number, signal: NodeJS.Signals): boolean => process.kill(pid, signal),
  log: logEntry,
  modelDir: path.join(homedir(), 'Library/Application Support/OneComme/models/comment-patterns'),
  spawnImpl: (command: string, args: readonly string[]): ManagedProcess => {
    const child = spawn(command, [...args], { stdio: 'ignore' })
    return {
      kill: (signal: NodeJS.Signals): boolean => child.kill(signal),
      onError: (listener: (error: unknown) => void): void => {
        child.on('error', listener)
      },
      onExit: (listener: () => void): void => {
        child.on('exit', listener)
      },
      pid: child.pid,
    }
  },
})

const llmPayload = async (): Promise<unknown> => ({
  ...llm.state(),
  ...(await models.state()),
})

const withModelState = async (result: Promise<PluginResponse>): Promise<PluginResponse> => {
  const response = await result
  if (response.code !== STATUS_OK) {
    return response
  }
  return { code: STATUS_OK, response: await llmPayload() }
}

const statePayload = (): Promise<unknown> =>
  readState({ ...state, autoMode: autoMode.isEnabled(), logCount: state.log.list().length })

const handleRead = async (action: string): Promise<PluginResponse | null> => {
  if (action === 'patterns') {
    return { code: STATUS_OK, response: { patterns: PATTERNS } }
  }
  if (action === 'state') {
    return { code: STATUS_OK, response: await statePayload() }
  }
  if (action === 'debug') {
    return { code: STATUS_OK, response: { entries: state.log.list(), state: await statePayload() } }
  }
  if (action === 'llm') {
    return { code: STATUS_OK, response: await llmPayload() }
  }
  return null
}

const handleLlmWrite = (
  method: string,
  action: string,
  body: Record<string, unknown>,
): PluginResponse | Promise<PluginResponse> | null => {
  if ((method === 'PUT' || method === 'POST') && action === 'llm') {
    return llm.save(body)
  }
  if (method === 'POST' && action === 'llm-download') {
    return withModelState(models.download())
  }
  if (method === 'POST' && action === 'llm-server-start') {
    return withModelState(models.startServer())
  }
  if (method === 'POST' && action === 'llm-server-stop') {
    return withModelState(models.stopServer())
  }
  return null
}

const handleWrite = (
  method: string,
  action: string,
  body: Record<string, unknown>,
): PluginResponse | Promise<PluginResponse> | null => {
  if (method === 'DELETE' && action === 'debug') {
    state.log.clear()
    return { code: STATUS_OK, response: { cleared: true } }
  }
  if ((method === 'PUT' || method === 'POST') && action === 'service') {
    return saveService(state, body, logEntry)
  }
  if ((method === 'PUT' || method === 'POST') && action === 'platform') {
    const response = savePlatform(state, body, logEntry)
    autoMode.reset()
    return response
  }
  if ((method === 'PUT' || method === 'POST') && action === 'auto') {
    return saveAutoMode(state, autoMode, body)
  }
  const llmResponse = handleLlmWrite(method, action, body)
  if (llmResponse !== null) {
    return llmResponse
  }
  if (method === 'POST' && action === 'send') {
    return sendPatterns(body, state.serviceId, logEntry, patternsForPlatform(state.platform))
  }
  if (method === 'POST' && action === 'send-custom') {
    return sendCustom(body, state.serviceId, logEntry)
  }
  return null
}

const handleRequest = async (req: PluginRequest): Promise<PluginResponse> => {
  const method = req.method.toUpperCase()
  const action = req.params?.['action'] ?? 'state'
  const body = readBody(req.body)
  const response =
    method === 'GET' ? await handleRead(action) : await handleWrite(method, action, body)
  return response ?? { code: STATUS_NOT_FOUND, response: {} }
}

const plugin = {
  author: 'kkkaoru',
  defaultState: {
    autoMode: false,
    commentsPerSecond: DEFAULT_COMMENTS_PER_SECOND,
    platform: DEFAULT_PLATFORM,
    serviceId: '',
  },
  destroy(): void {
    autoMode.stop()
    llm.destroy()
    models.destroy()
    state.store = null
  },
  init(context: PluginContext): void {
    state.store = context.store
    const stored = context.store.get('serviceId')
    state.serviceId = typeof stored === 'string' ? stored : ''
    state.commentsPerSecond = readCommentsPerSecond(
      context.store.get('commentsPerSecond'),
      DEFAULT_COMMENTS_PER_SECOND,
    )
    state.platform = readPlatform(context.store.get('platform'), DEFAULT_PLATFORM)
    llm.init(context.store)
    autoMode.setIntervalMs(intervalMsFor(state.commentsPerSecond))
    logEntry('info', 'init', `enabled: ${UID}`, null)
    if (context.store.get('autoMode') === true) {
      void autoMode.setEnabled(true)
    }
    console.info(`[comment-patterns] enabled: ${UID}`)
  },
  name: 'コメントパターン集',
  permissions: ['comments'],
  request: handleRequest,
  subscribe: (type: string, payload: unknown): void => {
    onCommentsEvent(type, payload, state, (message, data) => {
      logEntry('info', 'comments', message, data)
    })
  },
  uid: UID,
  url: `http://localhost:11180/plugins/${UID}/`,
  version,
}

export default plugin
