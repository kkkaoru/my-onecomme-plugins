/* eslint-disable max-lines -- ブラウザ用のエントリーポイント */
/* eslint-disable vitest/require-hook -- ブラウザ用のエントリーポイント */
import { changeService, sendCustom, sendIds } from './actions.js'
import { callPlugin } from './api.js'
import { applyAutoState, changeAutoMode, changeRate } from './auto.js'
import { clearLog, loadDebug } from './debug.js'
import { changeLlm, downloadModel, loadLlm, startLlmServer, stopLlmServer } from './llm.js'
import { applyPlatformState, changePlatform, filterPatterns } from './platform.js'
import { renderDebugState, renderPatterns, renderServiceSelect } from './render.js'

const REFRESH_INTERVAL_MS = 2000
const JSON_INDENT = 2

const state = {
  autoMode: false,
  busy: false,
  commentsPerSecond: 3,
  entries: [],
  llmDownloadActive: false,
  llmDownloadedBytes: 0,
  llmEnabled: false,
  llmEndpoint: 'http://127.0.0.1:11435',
  llmError: '',
  llmModelInstalled: false,
  llmModelSizeBytes: 0,
  llmServerRunning: false,
  llmTotalBytes: 0,
  patterns: [],
  platform: 'youtube',
  platforms: [],
  serviceId: '',
  services: [],
}

const elements = {
  autoMode: document.querySelector('#auto-mode'),
  clearLog: document.querySelector('#clear-log'),
  customJson: document.querySelector('#custom-json'),
  debug: document.querySelector('#debug'),
  debugState: document.querySelector('#debug-state'),
  error: document.querySelector('#error'),
  llmDownload: document.querySelector('#llm-download'),
  llmEndpoint: document.querySelector('#llm-endpoint'),
  llmMode: document.querySelector('#llm-mode'),
  llmServerStart: document.querySelector('#llm-server-start'),
  llmServerStop: document.querySelector('#llm-server-stop'),
  llmStatus: document.querySelector('#llm-model-status'),
  log: document.querySelector('#log'),
  patterns: document.querySelector('#patterns'),
  platform: document.querySelector('#platform'),
  rate: document.querySelector('#rate'),
  sendAll: document.querySelector('#send-all'),
  sendCustom: document.querySelector('#send-custom'),
  service: document.querySelector('#service'),
  status: document.querySelector('#status'),
  toggleDebug: document.querySelector('#toggle-debug'),
}

const messageOf = (error) => (error instanceof Error ? error.message : String(error))

const setStatus = (text, kind = '') => {
  elements.status.textContent = text
  elements.status.className = `cp-status ${kind}`
}

const showError = (message) => {
  elements.error.textContent = message
  elements.error.hidden = message === ''
}

const context = { elements, messageOf, setStatus, showError, state }

const refreshPatterns = () => {
  renderPatterns(elements.patterns, filterPatterns(state.patterns, state.platform), (ids) => {
    void sendIds(context, ids)
  })
}

const loadPatterns = async () => {
  const response = await callPlugin('patterns')
  state.patterns = response.patterns ?? []
  refreshPatterns()
}

const loadState = async () => {
  const response = await callPlugin('state')
  state.services = response.services ?? []
  state.serviceId = response.serviceId ?? ''
  applyAutoState(elements, state, response)
  applyPlatformState(elements, state, response)
  renderServiceSelect(elements.service, state.services, state.serviceId)
  renderDebugState(elements.debugState, response)
}

const attachLlmListeners = (uiElements, llmContext) => {
  uiElements.llmMode.addEventListener('change', () => {
    void changeLlm(llmContext)
  })
  uiElements.llmEndpoint.addEventListener('change', () => {
    void changeLlm(llmContext)
  })
  uiElements.llmDownload.addEventListener('click', () => {
    void downloadModel(llmContext)
  })
  uiElements.llmServerStart.addEventListener('click', () => {
    void startLlmServer(llmContext)
  })
  uiElements.llmServerStop.addEventListener('click', () => {
    void stopLlmServer(llmContext)
  })
}

const init = async () => {
  elements.autoMode.addEventListener('change', () => {
    void changeAutoMode(context)
  })
  elements.rate.addEventListener('change', () => {
    void changeRate(context)
  })
  elements.platform.addEventListener('change', () => {
    void changePlatform({ ...context, onPlatformChanged: refreshPatterns })
  })
  elements.sendAll.addEventListener('click', () => {
    void sendIds(
      context,
      filterPatterns(state.patterns, state.platform).map((pattern) => pattern.id),
    )
  })
  elements.toggleDebug.addEventListener('click', () => {
    elements.debug.hidden = !elements.debug.hidden
  })
  elements.clearLog.addEventListener('click', () => {
    void clearLog(elements, state)
  })
  elements.sendCustom.addEventListener('click', () => {
    void sendCustom(context)
  })
  elements.service.addEventListener('change', () => {
    void changeService(context)
  })
  attachLlmListeners(elements, context)
  elements.customJson.value = JSON.stringify(
    {
      comment: 'カスタムコメント',
      id: 'custom-1',
      isMember: true,
      name: 'カスタム',
      userId: 'custom-user',
    },
    null,
    JSON_INDENT,
  )
  await loadState()
  await loadPatterns()
  await loadDebug(elements, state)
  await loadLlm(elements, state)
  setStatus('接続済み', 'cp-ok')
  globalThis.setInterval(() => {
    void loadDebug(elements, state)
    void loadLlm(elements, state)
  }, REFRESH_INTERVAL_MS)
}

const main = async () => {
  try {
    await init()
  } catch (error) {
    setStatus('接続エラー', 'cp-error')
    showError(messageOf(error))
  }
}

void main()
