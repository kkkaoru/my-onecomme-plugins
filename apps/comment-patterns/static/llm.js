import { callPlugin } from './api.js'
import { loadDebug } from './debug.js'

// eslint-disable-next-line no-magic-numbers -- 1 MB のバイト数
const BYTES_PER_MB = 1024 * 1024
const PERCENT = 100

const formatMb = (bytes) => `${Math.round(bytes / BYTES_PER_MB)} MB`

const modelLabel = (state) => {
  if (state.llmDownloadActive) {
    if (state.llmTotalBytes > 0) {
      const percent = Math.min(
        PERCENT,
        Math.floor((state.llmDownloadedBytes / state.llmTotalBytes) * PERCENT),
      )
      return `ダウンロード中: ${percent}% (${formatMb(state.llmDownloadedBytes)} / ${formatMb(state.llmTotalBytes)})`
    }
    return `ダウンロード中: ${formatMb(state.llmDownloadedBytes)}`
  }
  if (state.llmModelInstalled) {
    return `モデル: ダウンロード済み (${formatMb(state.llmModelSizeBytes)})`
  }
  return 'モデル: 未ダウンロード'
}

const renderLlmStatus = (elements, state) => {
  const lines = [modelLabel(state), `サーバー: ${state.llmServerRunning ? '起動中' : '停止中'}`]
  if (state.llmError !== '') {
    lines.push(`エラー: ${state.llmError}`)
  }
  elements.llmStatus.textContent = lines.join('\n')
  elements.llmDownload.disabled = state.llmModelInstalled || state.llmDownloadActive
  elements.llmServerStart.disabled =
    !state.llmModelInstalled || state.llmServerRunning || state.llmDownloadActive
  elements.llmServerStop.disabled = !state.llmServerRunning
}

const applyModelState = (state, response) => {
  if (typeof response.modelInstalled === 'boolean') {
    state.llmModelInstalled = response.modelInstalled
  }
  if (typeof response.modelSizeBytes === 'number') {
    state.llmModelSizeBytes = response.modelSizeBytes
  }
  if (typeof response.downloadActive === 'boolean') {
    state.llmDownloadActive = response.downloadActive
  }
  if (typeof response.downloadedBytes === 'number') {
    state.llmDownloadedBytes = response.downloadedBytes
  }
  if (typeof response.totalBytes === 'number') {
    state.llmTotalBytes = response.totalBytes
  }
  if (typeof response.serverRunning === 'boolean') {
    state.llmServerRunning = response.serverRunning
  }
  if (typeof response.error === 'string' || response.error === null) {
    state.llmError = response.error ?? ''
  }
}

export const applyLlmState = (elements, state, response) => {
  if (typeof response.llmEnabled === 'boolean') {
    state.llmEnabled = response.llmEnabled
    elements.llmMode.checked = state.llmEnabled
  }
  if (typeof response.llmEndpoint === 'string') {
    state.llmEndpoint = response.llmEndpoint
    elements.llmEndpoint.value = state.llmEndpoint
  }
  applyModelState(state, response)
  renderLlmStatus(elements, state)
}

export const loadLlm = async (elements, state) => {
  const response = await callPlugin('llm')
  applyLlmState(elements, state, response)
}

export const changeLlm = async (context) => {
  const { elements, messageOf, setStatus, showError, state } = context
  try {
    const response = await callPlugin('llm', {
      body: { enabled: elements.llmMode.checked, llmEndpoint: elements.llmEndpoint.value },
      method: 'PUT',
    })
    applyLlmState(elements, state, response)
    setStatus(
      response.llmEnabled ? 'LLM テキストを有効にしました' : 'LLM テキストを無効にしました',
      'cp-ok',
    )
    await loadDebug(elements, state)
  } catch (error) {
    elements.llmMode.checked = state.llmEnabled
    setStatus('LLM 設定の変更に失敗しました', 'cp-error')
    showError(messageOf(error))
  }
}

const runLlmAction = async (context, action, message) => {
  const { elements, messageOf, setStatus, showError, state } = context
  try {
    const response = await callPlugin(action, { method: 'POST' })
    applyLlmState(elements, state, response)
    showError('')
    setStatus(message, 'cp-ok')
    await loadDebug(elements, state)
  } catch (error) {
    setStatus('LLM 操作に失敗しました', 'cp-error')
    showError(messageOf(error))
  }
}

export const downloadModel = (context) =>
  runLlmAction(context, 'llm-download', 'モデルをダウンロードしています…')

export const startLlmServer = (context) =>
  runLlmAction(context, 'llm-server-start', 'LLM サーバーを起動しました')

export const stopLlmServer = (context) =>
  runLlmAction(context, 'llm-server-stop', 'LLM サーバーを停止しました')
