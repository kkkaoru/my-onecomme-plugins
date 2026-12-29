/* eslint-disable vitest/require-hook -- これはテストではなく単体のスクリプト */
// Runs with bun.
// dist をわんコメのプラグインへ置く。state.json は dist に無いので保持される。
import { cpSync, existsSync, mkdirSync } from 'node:fs'
import { homedir } from 'node:os'
import path from 'node:path'

const APP = path.join(import.meta.dirname, '..')
const SUPPORT = path.join(homedir(), 'Library/Application Support/OneComme')
const SRC = path.join(APP, 'dist/comment-patterns')
const DEST = path.join(SUPPORT, 'plugins/comment-patterns')

if (!existsSync(SRC)) {
  console.error('[comment-patterns] dist missing; run bun run build first')
  process.exit(1)
}
if (!existsSync(SUPPORT)) {
  console.info('[comment-patterns] OneComme not installed; skip copy')
  process.exit(0)
}
mkdirSync(DEST, { recursive: true })
cpSync(SRC, DEST, { recursive: true })
console.info(`[comment-patterns] copied plugin -> ${DEST}`)
