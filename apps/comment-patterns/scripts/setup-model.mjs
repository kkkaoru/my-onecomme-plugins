/* eslint-disable vitest/require-hook -- これはテストではなく単体のスクリプト */
// Runs with bun.
// 任意の超軽量モデル (Qwen2.5-0.5B-Instruct Q4_K_M) をダウンロードする。
import { createWriteStream, existsSync, mkdirSync, renameSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import path from 'node:path'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'

const MODEL_URL =
  'https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/main/qwen2.5-0.5b-instruct-q4_k_m.gguf'
const MODEL_DIR = path.join(
  homedir(),
  'Library/Application Support/OneComme/models/comment-patterns',
)
const MODEL_PATH = path.join(MODEL_DIR, 'qwen2.5-0.5b-instruct-q4_k_m.gguf')

if (existsSync(MODEL_PATH) && statSync(MODEL_PATH).size > 0) {
  console.info(`[comment-patterns] model already exists: ${MODEL_PATH}`)
  process.exit(0)
}

mkdirSync(MODEL_DIR, { recursive: true })
const tempPath = `${MODEL_PATH}.part`
const response = await fetch(MODEL_URL)
if (!response.ok || response.body === null) {
  console.error(`[comment-patterns] download failed: HTTP ${response.status}`)
  process.exit(1)
}
console.info(`[comment-patterns] downloading ${MODEL_URL}`)
await pipeline(Readable.fromWeb(response.body), createWriteStream(tempPath))
renameSync(tempPath, MODEL_PATH)
console.info(`[comment-patterns] model ready: ${MODEL_PATH}`)
