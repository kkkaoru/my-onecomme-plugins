// Runs with bun.
export const API_BASE = 'http://127.0.0.1:11180/api'
export const DEFAULT_LLM_ENDPOINT = 'http://127.0.0.1:11435'
export const LLM_HEALTH_TIMEOUT_MS = 800
export const LLM_HEALTH_URL = `${DEFAULT_LLM_ENDPOINT}/health`
export const LLM_MODEL_FILENAME = 'qwen2.5-0.5b-instruct-q4_k_m.gguf'
export const LLM_MODEL_URL =
  'https://huggingface.co/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/main/qwen2.5-0.5b-instruct-q4_k_m.gguf'
export const LLM_SERVER_ALIAS = 'qwen2.5-0.5b-instruct'
export const LLM_SERVER_CONTEXT_SIZE = '512'
export const LLM_SERVER_HOST = '127.0.0.1'
export const LLM_SERVER_PORT = '11435'
export const DEFAULT_COMMENTS_PER_SECOND = 3
export const MAX_COMMENTS_PER_SECOND = 20
export const LLM_POOL_SIZE = 30
export const LLM_REFRESH_MS = 1500
export const MAX_LOG_ENTRIES = 200
export const MIN_COMMENTS_PER_SECOND = 1
export const MS_PER_SECOND = 1000
export const STATUS_OK = 200
export const STATUS_BAD_REQUEST = 400
export const STATUS_NOT_FOUND = 404
export const STATUS_SERVER_ERROR = 500
export const YOUTUBE_MAX_COMMENT_LENGTH = 200
