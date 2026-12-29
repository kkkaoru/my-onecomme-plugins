import { callPlugin } from './api.js'
import { loadDebug } from './debug.js'

export const sendIds = async (context, ids) => {
  const { elements, messageOf, setStatus, showError, state } = context
  if (state.busy) {
    return
  }
  state.busy = true
  elements.sendAll.disabled = true
  try {
    const response = await callPlugin('send', { body: { ids }, method: 'POST' })
    setStatus(response.ok ? '送信しました' : '一部失敗しました', response.ok ? 'cp-ok' : 'cp-error')
    showError(response.ok ? '' : JSON.stringify(response.results))
    await loadDebug(elements, state)
  } catch (error) {
    setStatus('送信エラー', 'cp-error')
    showError(messageOf(error))
  } finally {
    state.busy = false
    elements.sendAll.disabled = false
  }
}

export const sendCustom = async (context) => {
  const { elements, messageOf, setStatus, showError, state } = context
  try {
    const comment = JSON.parse(elements.customJson.value)
    if (typeof comment !== 'object' || comment === null) {
      throw new Error('JSON オブジェクトを入力してください')
    }
    const response = await callPlugin('send-custom', { body: { comment }, method: 'POST' })
    setStatus(
      response.ok ? 'カスタム送信しました' : 'カスタム送信に失敗しました',
      response.ok ? 'cp-ok' : 'cp-error',
    )
    await loadDebug(elements, state)
  } catch (error) {
    setStatus('カスタム送信エラー', 'cp-error')
    showError(messageOf(error))
  }
}

export const changeService = async (context) => {
  const { elements, messageOf, setStatus, showError, state } = context
  try {
    const response = await callPlugin('service', {
      body: { serviceId: elements.service.value },
      method: 'PUT',
    })
    state.serviceId = response.serviceId
    setStatus('送信先を保存しました', 'cp-ok')
  } catch (error) {
    setStatus('保存エラー', 'cp-error')
    showError(messageOf(error))
  }
}
