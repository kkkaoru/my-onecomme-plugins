/* eslint-disable vitest/require-hook -- これはテストではなく単体のスクリプト */
// Runs with bun.
// ダウンロード済みのモデルを llama-server (OpenAI 互換) として起動する。
import { spawn } from 'node:child_process'
import { existsSync, rmSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import path from 'node:path'

const MODEL_DIR = path.join(
  homedir(),
  'Library/Application Support/OneComme/models/comment-patterns',
)
const MODEL_PATH = path.join(MODEL_DIR, 'qwen2.5-0.5b-instruct-q4_k_m.gguf')
const PID_PATH = path.join(MODEL_DIR, 'llama-server.pid')
const HOST = '127.0.0.1'
const PORT = '11435'
const CONTEXT_SIZE = '512'

if (!existsSync(MODEL_PATH)) {
  console.error('[comment-patterns] model missing; run model:setup first')
  process.exit(1)
}

const child = spawn(
  'llama-server',
  [
    '-m',
    MODEL_PATH,
    '--host',
    HOST,
    '--port',
    PORT,
    '-c',
    CONTEXT_SIZE,
    '--alias',
    'qwen2.5-0.5b-instruct',
  ],
  { stdio: 'inherit' },
)
if (child.pid !== undefined) {
  writeFileSync(PID_PATH, String(child.pid))
}
child.on('exit', (code) => {
  rmSync(PID_PATH, { force: true })
  process.exitCode = code ?? 1
})
