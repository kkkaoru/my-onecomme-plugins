import { callPlugin } from './api.js'
import { renderDebugState, renderLog } from './render.js'

export const loadDebug = async (elements, state) => {
  const response = await callPlugin('debug')
  state.entries = response.entries ?? []
  renderLog(elements.log, state.entries)
  if (response.state !== undefined) {
    renderDebugState(elements.debugState, response.state)
  }
}

export const clearLog = async (elements, state) => {
  await callPlugin('debug', { method: 'DELETE' })
  await loadDebug(elements, state)
}
