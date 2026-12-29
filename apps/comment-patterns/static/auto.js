import { callPlugin } from './api.js'
import { loadDebug } from './debug.js'

export const applyAutoState = (elements, state, response) => {
  if (typeof response.autoMode === 'boolean') {
    state.autoMode = response.autoMode
    elements.autoMode.checked = state.autoMode
  }
  if (typeof response.commentsPerSecond === 'number') {
    state.commentsPerSecond = response.commentsPerSecond
    elements.rate.value = String(response.commentsPerSecond)
  }
}

export const changeAutoMode = async (context) => {
  const { elements, messageOf, setStatus, showError, state } = context
  const enabled = elements.autoMode.checked
  try {
    const response = await callPlugin('auto', { body: { enabled }, method: 'PUT' })
    applyAutoState(elements, state, response)
    setStatus(state.autoMode ? '自動モードを有効にしました' : '自動モードを無効にしました', 'cp-ok')
    await loadDebug(elements, state)
  } catch (error) {
    elements.autoMode.checked = !enabled
    setStatus('自動モードの変更に失敗しました', 'cp-error')
    showError(messageOf(error))
  }
}

export const changeRate = async (context) => {
  const { elements, messageOf, setStatus, showError, state } = context
  try {
    const response = await callPlugin('auto', {
      body: { commentsPerSecond: Number(elements.rate.value) },
      method: 'PUT',
    })
    applyAutoState(elements, state, response)
    setStatus(`毎秒 ${state.commentsPerSecond} 件に設定しました`, 'cp-ok')
    await loadDebug(elements, state)
  } catch (error) {
    elements.rate.value = String(state.commentsPerSecond)
    setStatus('速度の変更に失敗しました', 'cp-error')
    showError(messageOf(error))
  }
}
