/* eslint-disable import/no-nodejs-modules -- モデル管理のテストは実ファイルシステムを使う */
/* eslint-disable no-throw-literal -- 非 Error 例外の分岐を検証する */
/* eslint-disable prefer-promise-reject-errors -- 非 Error 拒否の分岐を検証する */
/* eslint-disable unicorn/no-await-expression-member -- テストの状態確認を簡潔にする */
/* eslint-disable vitest/max-expects -- 複数の状態をまとめて確認する */
// Runs with bun.
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { afterEach, expect, test, vi } from 'vitest'

import { createModelManager } from './model-manager'
import type { ManagedProcess, ModelManager, ModelManagerOptions } from './model-manager'
import { LLM_HEALTH_URL, LLM_MODEL_FILENAME } from './plugin-constants'

const createdDirs: string[] = []

afterEach(() => {
  for (const dir of createdDirs) {
    rmSync(dir, { force: true, recursive: true })
  }
  createdDirs.length = 0
})

const makeDir = (): string => {
  const dir = mkdtempSync(path.join(tmpdir(), 'cp-model-'))
  createdDirs.push(dir)
  return dir
}

const modelPathOf = (dir: string): string => path.join(dir, LLM_MODEL_FILENAME)
const pidPathOf = (dir: string): string => path.join(dir, 'llama-server.pid')

interface FakeProcess {
  readonly emitError: (error: unknown) => void
  readonly emitExit: () => void
  readonly killed: string[]
  readonly process: ManagedProcess
}

const createFakeProcess = (pid?: number): FakeProcess => {
  const errorListeners: ((error: unknown) => void)[] = []
  const exitListeners: (() => void)[] = []
  const killed: string[] = []
  const process: ManagedProcess = {
    kill: (signal) => {
      killed.push(signal)
      return true
    },
    onError: (listener) => {
      errorListeners.push(listener)
    },
    onExit: (listener) => {
      exitListeners.push(listener)
    },
    pid,
  }
  return {
    emitError: (error) => {
      for (const listener of errorListeners) {
        listener(error)
      }
    },
    emitExit: () => {
      for (const listener of exitListeners) {
        listener()
      }
    },
    killed,
    process,
  }
}

interface ManagerOverrides {
  readonly fetchImpl: ModelManagerOptions['fetchImpl']
  readonly killImpl?: ModelManagerOptions['killImpl']
  readonly spawnImpl?: ModelManagerOptions['spawnImpl']
}

const createManager = (
  dir: string,
  overrides: ManagerOverrides,
): { readonly logs: string[]; readonly manager: ModelManager } => {
  const logs: string[] = []
  const manager = createModelManager({
    fetchImpl: overrides.fetchImpl,
    killImpl: overrides.killImpl ?? ((): boolean => true),
    log: (_level, _event, message): void => {
      logs.push(message)
    },
    modelDir: dir,
    spawnImpl: overrides.spawnImpl ?? ((): ManagedProcess => createFakeProcess(4321).process),
  })
  return { logs, manager }
}

const okHealth = (): Promise<Response> => Promise.resolve(Response.json({ status: 'ok' }))
const unhealthy = (): Promise<Response> => Promise.resolve(new Response('', { status: 503 }))

const healthFetch =
  (
    download: () => Promise<Response>,
    health: () => Promise<Response> = okHealth,
  ): ((input: string) => Promise<Response>) =>
  (input: string): Promise<Response> =>
    input === LLM_HEALTH_URL ? health() : download()

test('reports missing model and stopped server when health fails', async () => {
  expect.hasAssertions()
  const dir = makeDir()
  const { manager } = createManager(dir, {
    fetchImpl: () => Promise.reject(new Error('offline')),
  })
  expect(await manager.state()).toStrictEqual({
    downloadActive: false,
    downloadedBytes: 0,
    error: null,
    modelInstalled: false,
    modelSizeBytes: 0,
    serverRunning: false,
    totalBytes: 0,
  })
})

test('downloads a model, exposes progress, and skips installed or active downloads', async () => {
  expect.hasAssertions()
  const dir = makeDir()
  const pending = Promise.withResolvers<Response>()
  const { logs, manager } = createManager(dir, {
    fetchImpl: healthFetch(() => pending.promise),
  })
  const first = await manager.download()
  expect(first.code).toBe(200)
  const active = await manager.download()
  expect(active.response).toMatchObject({ downloadActive: true, downloadedBytes: 0, totalBytes: 0 })
  const body = new ReadableStream<Uint8Array>({
    start(controller): void {
      controller.enqueue(new TextEncoder().encode('abc'))
      controller.enqueue(new TextEncoder().encode('def'))
      controller.close()
    },
  })
  pending.resolve(new Response(body, { headers: { 'content-length': '6' } }))
  await vi.waitFor(async () => {
    expect((await manager.state()).downloadActive).toBe(false)
  })
  expect(await manager.state()).toMatchObject({
    downloadedBytes: 6,
    error: null,
    modelInstalled: true,
    modelSizeBytes: 6,
    totalBytes: 6,
  })
  expect(existsSync(modelPathOf(dir))).toBe(true)
  const again = await manager.download()
  expect(again.response).toMatchObject({ modelInstalled: true })
  expect(logs).toContain('model downloaded')
})

test('downloads without content-length and keeps progress at zero total', async () => {
  expect.hasAssertions()
  const dir = makeDir()
  const { manager } = createManager(dir, {
    fetchImpl: healthFetch(() => Promise.resolve(new Response('xyz'))),
  })
  await manager.download()
  await vi.waitFor(async () => {
    expect((await manager.state()).downloadActive).toBe(false)
  })
  expect(await manager.state()).toMatchObject({
    downloadedBytes: 3,
    error: null,
    modelInstalled: true,
    totalBytes: 0,
  })
})

test('handles an invalid content-length header', async () => {
  expect.hasAssertions()
  const dir = makeDir()
  const { manager } = createManager(dir, {
    fetchImpl: healthFetch(() =>
      Promise.resolve(new Response('xy', { headers: { 'content-length': 'abc' } })),
    ),
  })
  await manager.download()
  await vi.waitFor(async () => {
    expect((await manager.state()).downloadActive).toBe(false)
  })
  expect((await manager.state()).totalBytes).toBe(0)
})

test('rejects empty download bodies and HTTP failures', async () => {
  expect.hasAssertions()
  const emptyDir = makeDir()
  const empty = createManager(emptyDir, {
    fetchImpl: healthFetch(() => Promise.resolve(new Response(null))),
  })
  await empty.manager.download()
  await vi.waitFor(async () => {
    expect((await empty.manager.state()).downloadActive).toBe(false)
  })
  expect((await empty.manager.state()).error).toBe('download failed: empty body')
  expect(existsSync(`${modelPathOf(emptyDir)}.part`)).toBe(false)

  const httpDir = makeDir()
  const http = createManager(httpDir, {
    fetchImpl: healthFetch(() => Promise.resolve(new Response('nope', { status: 500 }))),
  })
  await http.manager.download()
  await vi.waitFor(async () => {
    expect((await http.manager.state()).downloadActive).toBe(false)
  })
  expect((await http.manager.state()).error).toBe('download failed: HTTP 500')
})

test('uses string errors for non-Error download failures', async () => {
  expect.hasAssertions()
  const dir = makeDir()
  const { manager } = createManager(dir, {
    fetchImpl: healthFetch(() => Promise.reject('boom')),
  })
  await manager.download()
  await vi.waitFor(async () => {
    expect((await manager.state()).downloadActive).toBe(false)
  })
  expect((await manager.state()).error).toBe('boom')
})

test('requires an installed model before starting the server', async () => {
  expect.hasAssertions()
  const dir = makeDir()
  const { manager } = createManager(dir, {
    fetchImpl: healthFetch(() => Promise.resolve(Response.json({})), unhealthy),
  })
  expect(await manager.startServer()).toStrictEqual({
    code: 400,
    response: 'モデルが未ダウンロードです。先にダウンロードしてください。',
  })
})

test('does not spawn a second server when health is already ok', async () => {
  expect.hasAssertions()
  const dir = makeDir()
  writeFileSync(modelPathOf(dir), 'model')
  const { manager } = createManager(dir, {
    fetchImpl: healthFetch(() => Promise.resolve(Response.json({}))),
    spawnImpl: (): ManagedProcess => {
      throw new Error('should not spawn')
    },
  })
  expect((await manager.startServer()).code).toBe(200)
})

test('starts the server, writes the pid, and stops it through the owned child', async () => {
  expect.hasAssertions()
  const dir = makeDir()
  writeFileSync(modelPathOf(dir), 'model')
  const fake = createFakeProcess(4321)
  const spawnCalls = { count: 0 }
  const { logs, manager } = createManager(dir, {
    fetchImpl: healthFetch(() => Promise.resolve(Response.json({})), unhealthy),
    spawnImpl: (_command, args) => {
      spawnCalls.count += 1
      expect(args).toContain('--port')
      return fake.process
    },
  })
  expect((await manager.startServer()).code).toBe(200)
  expect(spawnCalls.count).toBe(1)
  expect(readFileSync(pidPathOf(dir), 'utf8')).toBe('4321')
  expect((await manager.startServer()).code).toBe(200)
  expect(spawnCalls.count).toBe(1)
  expect((await manager.stopServer()).code).toBe(200)
  expect(fake.killed).toStrictEqual(['SIGTERM'])
  expect(existsSync(pidPathOf(dir))).toBe(false)
  expect(logs).toContain('server stop requested')
  expect((await manager.stopServer()).code).toBe(200)
})

test('starts without a pid file when the process has no pid', async () => {
  expect.hasAssertions()
  const dir = makeDir()
  writeFileSync(modelPathOf(dir), 'model')
  const fake = createFakeProcess()
  const { manager } = createManager(dir, {
    fetchImpl: healthFetch(() => Promise.resolve(Response.json({})), unhealthy),
    spawnImpl: () => fake.process,
  })
  await manager.startServer()
  expect(existsSync(pidPathOf(dir))).toBe(false)
  await manager.stopServer()
  expect(fake.killed).toStrictEqual(['SIGTERM'])
})

test('reports spawn errors as server errors', async () => {
  expect.hasAssertions()
  const dir = makeDir()
  writeFileSync(modelPathOf(dir), 'model')
  const { manager } = createManager(dir, {
    fetchImpl: healthFetch(() => Promise.resolve(Response.json({})), unhealthy),
    spawnImpl: (): ManagedProcess => {
      throw new Error('missing binary')
    },
  })
  expect(await manager.startServer()).toStrictEqual({ code: 500, response: 'missing binary' })
  expect((await manager.state()).error).toBe('missing binary')
})

test('uses string errors for non-Error server start failures', async () => {
  expect.hasAssertions()
  const dir = makeDir()
  writeFileSync(modelPathOf(dir), 'model')
  const { manager } = createManager(dir, {
    fetchImpl: healthFetch(() => Promise.resolve(Response.json({})), unhealthy),
    spawnImpl: (): ManagedProcess => {
      throw 'raw'
    },
  })
  expect(await manager.startServer()).toStrictEqual({ code: 500, response: 'raw' })
})

test('handles server error and stale exit events', async () => {
  expect.hasAssertions()
  const dir = makeDir()
  writeFileSync(modelPathOf(dir), 'model')
  const fake = createFakeProcess(555)
  const { logs, manager } = createManager(dir, {
    fetchImpl: healthFetch(() => Promise.resolve(Response.json({})), unhealthy),
    spawnImpl: () => fake.process,
  })
  await manager.startServer()
  fake.emitError(new Error('boom'))
  expect((await manager.state()).error).toBe('server failed: Error: boom')
  fake.emitExit()
  expect(existsSync(pidPathOf(dir))).toBe(false)
  expect(logs).toContain('server exited')
})

test('clears the child and pid file when the server exits', async () => {
  expect.hasAssertions()
  const dir = makeDir()
  writeFileSync(modelPathOf(dir), 'model')
  const fake = createFakeProcess(556)
  const { manager } = createManager(dir, {
    fetchImpl: healthFetch(() => Promise.resolve(Response.json({})), unhealthy),
    spawnImpl: () => fake.process,
  })
  await manager.startServer()
  fake.emitExit()
  expect(existsSync(pidPathOf(dir))).toBe(false)
  expect((await manager.stopServer()).code).toBe(200)
})

test('stops an external server via the pid file and ignores invalid or missing pids', async () => {
  expect.hasAssertions()
  const dir = makeDir()
  const killedPids: number[] = []
  const { manager } = createManager(dir, {
    fetchImpl: healthFetch(() => Promise.resolve(Response.json({}))),
    killImpl: (pid) => {
      killedPids.push(pid)
      return true
    },
  })
  writeFileSync(pidPathOf(dir), String(99_999))
  expect((await manager.stopServer()).code).toBe(200)
  expect(killedPids).toStrictEqual([99_999])
  expect(existsSync(pidPathOf(dir))).toBe(false)
  writeFileSync(pidPathOf(dir), 'abc')
  expect((await manager.stopServer()).code).toBe(200)
  rmSync(pidPathOf(dir), { force: true })
  expect((await manager.stopServer()).code).toBe(200)
  expect(killedPids).toStrictEqual([99_999])
})

test('logs kill failures when stopping an external server', async () => {
  expect.hasAssertions()
  const dir = makeDir()
  writeFileSync(pidPathOf(dir), '123')
  const { logs, manager } = createManager(dir, {
    fetchImpl: healthFetch(() => Promise.resolve(Response.json({}))),
    killImpl: () => {
      throw new Error('denied')
    },
  })
  await manager.stopServer()
  expect(logs).toContain('failed to stop server pid 123')
})

test('kills an owned server on destroy and tolerates repeated destroy', async () => {
  expect.hasAssertions()
  const dir = makeDir()
  writeFileSync(modelPathOf(dir), 'model')
  const fake = createFakeProcess(777)
  const { manager } = createManager(dir, {
    fetchImpl: healthFetch(() => Promise.resolve(Response.json({})), unhealthy),
    spawnImpl: () => fake.process,
  })
  await manager.startServer()
  manager.destroy()
  expect(fake.killed).toStrictEqual(['SIGTERM'])
  expect(existsSync(pidPathOf(dir))).toBe(false)
  manager.destroy()
  expect(fake.killed).toStrictEqual(['SIGTERM'])
})
