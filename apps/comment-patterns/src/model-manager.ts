/* eslint-disable import/no-nodejs-modules -- OneComme プラグインは Node で動く */
/* eslint-disable max-lines -- モデル管理のファイル・プロセス処理をまとめる */
/* eslint-disable no-await-in-loop -- ダウンロードしたチャンクを順に書き込む */
// Runs with bun.
// ローカル LLM モデルのダウンロードと llama-server の起動・停止を管理する。
import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { open } from 'node:fs/promises'
import path from 'node:path'

import {
  LLM_HEALTH_TIMEOUT_MS,
  LLM_HEALTH_URL,
  LLM_MODEL_FILENAME,
  LLM_MODEL_URL,
  LLM_SERVER_ALIAS,
  LLM_SERVER_CONTEXT_SIZE,
  LLM_SERVER_HOST,
  LLM_SERVER_PORT,
  STATUS_BAD_REQUEST,
  STATUS_OK,
  STATUS_SERVER_ERROR,
} from './plugin-constants'
import type { PluginResponse } from './plugin-types'

type Log = (level: 'info' | 'error', event: string, message: string, data: unknown) => void
type FetchLike = (input: string, init?: RequestInit) => Promise<Response>
type KillLike = (pid: number, signal: NodeJS.Signals) => boolean

export interface ManagedProcess {
  readonly kill: (signal: NodeJS.Signals) => boolean
  readonly onError: (listener: (error: unknown) => void) => void
  readonly onExit: (listener: () => void) => void
  readonly pid: number | undefined
}

export interface ModelManagerOptions {
  readonly fetchImpl: FetchLike
  readonly killImpl: KillLike
  readonly log: Log
  readonly modelDir: string
  readonly spawnImpl: (command: string, args: readonly string[]) => ManagedProcess
}

export interface ModelStatus {
  readonly downloadActive: boolean
  readonly downloadedBytes: number
  readonly error: string | null
  readonly modelInstalled: boolean
  readonly modelSizeBytes: number
  readonly serverRunning: boolean
  readonly totalBytes: number
}

export interface ModelManager {
  readonly destroy: () => void
  readonly download: () => Promise<PluginResponse>
  readonly startServer: () => Promise<PluginResponse>
  readonly state: () => Promise<ModelStatus>
  readonly stopServer: () => Promise<PluginResponse>
}

interface Runtime {
  readonly fetchImpl: FetchLike
  readonly killImpl: KillLike
  readonly log: Log
  readonly modelDir: string
  readonly modelPath: string
  readonly pidPath: string
  readonly spawnImpl: (command: string, args: readonly string[]) => ManagedProcess
}

interface InternalState {
  child: ManagedProcess | null
  downloadActive: boolean
  downloadedBytes: number
  error: string | null
  totalBytes: number
}

const readModelSize = (modelPath: string): number => {
  if (!existsSync(modelPath)) {
    return 0
  }
  return statSync(modelPath).size
}

const checkHealth = async (runtime: Runtime): Promise<boolean> => {
  try {
    const response = await runtime.fetchImpl(LLM_HEALTH_URL, {
      signal: AbortSignal.timeout(LLM_HEALTH_TIMEOUT_MS),
    })
    return response.ok
  } catch {
    return false
  }
}

const computeStatus = async (runtime: Runtime, state: InternalState): Promise<ModelStatus> => {
  const modelSizeBytes = readModelSize(runtime.modelPath)
  return {
    downloadActive: state.downloadActive,
    downloadedBytes: state.downloadedBytes,
    error: state.error,
    modelInstalled: modelSizeBytes > 0,
    modelSizeBytes,
    serverRunning: await checkHealth(runtime),
    totalBytes: state.totalBytes,
  }
}

const parseTotal = (value: string | null): number => {
  const total = Number(value)
  return Number.isFinite(total) && total > 0 ? total : 0
}

const writeModel = async (
  response: Response,
  partPath: string,
  onProgress: (downloadedBytes: number, totalBytes: number) => void,
): Promise<void> => {
  if (response.body === null) {
    throw new Error('download failed: empty body')
  }
  const totalBytes = parseTotal(response.headers.get('content-length'))
  const handle = await open(partPath, 'w')
  try {
    const reader = response.body.getReader()
    const progress = { bytes: 0, done: false }
    while (!progress.done) {
      const result = await reader.read()
      if (result.done) {
        progress.done = true
      } else {
        await handle.write(result.value)
        progress.bytes += result.value.byteLength
        onProgress(progress.bytes, totalBytes)
      }
    }
  } finally {
    await handle.close()
  }
}

const downloadModelFile = async (runtime: Runtime, state: InternalState): Promise<void> => {
  const partPath = `${runtime.modelPath}.part`
  try {
    mkdirSync(runtime.modelDir, { recursive: true })
    const response = await runtime.fetchImpl(LLM_MODEL_URL)
    if (!response.ok) {
      throw new Error(`download failed: HTTP ${response.status}`)
    }
    await writeModel(response, partPath, (downloadedBytes, totalBytes) => {
      state.downloadedBytes = downloadedBytes
      state.totalBytes = totalBytes
    })
    renameSync(partPath, runtime.modelPath)
    runtime.log('info', 'llm-model', 'model downloaded', null)
  } catch (error) {
    rmSync(partPath, { force: true })
    state.error = error instanceof Error ? error.message : String(error)
    runtime.log('error', 'llm-model', `download failed: ${String(error)}`, null)
  } finally {
    state.downloadActive = false
  }
}

const runDownload = async (runtime: Runtime, state: InternalState): Promise<PluginResponse> => {
  const status = await computeStatus(runtime, state)
  if (status.modelInstalled || state.downloadActive) {
    return { code: STATUS_OK, response: status }
  }
  state.downloadActive = true
  state.downloadedBytes = 0
  state.totalBytes = 0
  state.error = null
  runtime.log('info', 'llm-model', 'download started', null)
  void downloadModelFile(runtime, state)
  return { code: STATUS_OK, response: await computeStatus(runtime, state) }
}

const writePid = (pidPath: string, pid: number | undefined): void => {
  if (pid === undefined) {
    return
  }
  writeFileSync(pidPath, String(pid))
}

const readPid = (pidPath: string): number | null => {
  if (!existsSync(pidPath)) {
    return null
  }
  const parsed = Number(readFileSync(pidPath, 'utf8').trim())
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null
}

const removePid = (pidPath: string): void => {
  rmSync(pidPath, { force: true })
}

const killProcess = (runtime: Runtime, pid: number): void => {
  try {
    runtime.killImpl(pid, 'SIGTERM')
  } catch {
    runtime.log('error', 'llm-model', `failed to stop server pid ${pid}`, null)
  }
}

const serverArgs = (modelPath: string): readonly string[] => [
  '-m',
  modelPath,
  '--host',
  LLM_SERVER_HOST,
  '--port',
  LLM_SERVER_PORT,
  '-c',
  LLM_SERVER_CONTEXT_SIZE,
  '--alias',
  LLM_SERVER_ALIAS,
]

const runStartServer = async (runtime: Runtime, state: InternalState): Promise<PluginResponse> => {
  const status = await computeStatus(runtime, state)
  if (!status.modelInstalled) {
    return {
      code: STATUS_BAD_REQUEST,
      response: 'モデルが未ダウンロードです。先にダウンロードしてください。',
    }
  }
  if (status.serverRunning || state.child !== null) {
    return { code: STATUS_OK, response: status }
  }
  state.error = null
  try {
    const child = runtime.spawnImpl('llama-server', serverArgs(runtime.modelPath))
    state.child = child
    writePid(runtime.pidPath, child.pid)
    child.onError((error) => {
      state.error = `server failed: ${String(error)}`
      state.child = null
      runtime.log('error', 'llm-model', state.error, null)
    })
    child.onExit(() => {
      if (state.child === child) {
        state.child = null
      }
      removePid(runtime.pidPath)
      runtime.log('info', 'llm-model', 'server exited', null)
    })
    runtime.log('info', 'llm-model', 'server starting', null)
  } catch (error) {
    state.error = error instanceof Error ? error.message : String(error)
    runtime.log('error', 'llm-model', `server start failed: ${String(error)}`, null)
    return { code: STATUS_SERVER_ERROR, response: state.error }
  }
  return { code: STATUS_OK, response: await computeStatus(runtime, state) }
}

const runStopServer = async (runtime: Runtime, state: InternalState): Promise<PluginResponse> => {
  const status = await computeStatus(runtime, state)
  if (!status.serverRunning && state.child === null) {
    return { code: STATUS_OK, response: status }
  }
  if (state.child === null) {
    const pid = readPid(runtime.pidPath)
    if (pid !== null) {
      killProcess(runtime, pid)
      removePid(runtime.pidPath)
    }
  } else {
    state.child.kill('SIGTERM')
    state.child = null
    removePid(runtime.pidPath)
  }
  runtime.log('info', 'llm-model', 'server stop requested', null)
  return { code: STATUS_OK, response: await computeStatus(runtime, state) }
}

export const createModelManager = (options: ModelManagerOptions): ModelManager => {
  const runtime: Runtime = {
    fetchImpl: options.fetchImpl,
    killImpl: options.killImpl,
    log: options.log,
    modelDir: options.modelDir,
    modelPath: path.join(options.modelDir, LLM_MODEL_FILENAME),
    pidPath: path.join(options.modelDir, 'llama-server.pid'),
    spawnImpl: options.spawnImpl,
  }
  const state: InternalState = {
    child: null,
    downloadActive: false,
    downloadedBytes: 0,
    error: null,
    totalBytes: 0,
  }
  return {
    destroy: (): void => {
      if (state.child !== null) {
        state.child.kill('SIGTERM')
        state.child = null
        removePid(runtime.pidPath)
      }
    },
    download: (): Promise<PluginResponse> => runDownload(runtime, state),
    startServer: (): Promise<PluginResponse> => runStartServer(runtime, state),
    state: (): Promise<ModelStatus> => computeStatus(runtime, state),
    stopServer: (): Promise<PluginResponse> => runStopServer(runtime, state),
  }
}
