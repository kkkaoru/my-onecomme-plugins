import { callPlugin } from './api.js'
import { loadDebug } from './debug.js'

export const filterPatterns = (patterns, platform) =>
  patterns.filter((pattern) => pattern.platform === 'common' || pattern.platform === platform)

export const renderPlatformSelect = (select, platforms, platform) => {
  select.replaceChildren(
    ...platforms.map((item) => {
      const option = document.createElement('option')
      option.value = item.id
      option.textContent = item.label
      return option
    }),
  )
  select.value = platform
}

export const applyPlatformState = (elements, state, response) => {
  if (typeof response.platform === 'string') {
    state.platform = response.platform
  }
  if (Array.isArray(response.platforms)) {
    state.platforms = response.platforms
  }
  if (state.platforms.length > 0) {
    renderPlatformSelect(elements.platform, state.platforms, state.platform)
  }
}

export const changePlatform = async (context) => {
  const { elements, messageOf, onPlatformChanged, setStatus, showError, state } = context
  try {
    const response = await callPlugin('platform', {
      body: { platform: elements.platform.value },
      method: 'PUT',
    })
    state.platform = response.platform
    const [selected] = elements.platform.selectedOptions
    const label = selected ? selected.textContent : state.platform
    setStatus(`プラットフォームを ${label} に変更しました`, 'cp-ok')
    onPlatformChanged()
    await loadDebug(elements, state)
  } catch (error) {
    elements.platform.value = state.platform
    setStatus('プラットフォームの変更に失敗しました', 'cp-error')
    showError(messageOf(error))
  }
}
