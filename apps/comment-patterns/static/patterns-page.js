import { callPlugin } from './api.js'
import { filterPatterns } from './platform.js'
import { renderPatternPreviews } from './render.js'

const NORMAL_CATEGORIES = new Set(['attribute', 'badge', 'basic', 'icon', 'length', 'name'])
const REQUIRED_IDS = new Set([
  'translated',
  'youtube-handle',
  'youtube-original-user',
  'youtube-speech-text',
  'youtube-anonymous',
])

const container = document.querySelector('#patterns')
const errorElement = document.querySelector('#error')
const params = new URLSearchParams(globalThis.location.search)
const platform = document.body.dataset.platform ?? params.get('platform') ?? ''
const showAll = params.get('all') === '1' || globalThis.location.hash === '#all'

const selectMinimal = (patterns) => {
  const selected = new Set()
  for (const pattern of patterns) {
    if (!NORMAL_CATEGORIES.has(pattern.category) || REQUIRED_IDS.has(pattern.id)) {
      selected.add(pattern.id)
    }
  }
  for (const category of NORMAL_CATEGORIES) {
    const covered = patterns.some(
      (pattern) => selected.has(pattern.id) && pattern.category === category,
    )
    if (!covered) {
      const fallback = patterns.find((pattern) => pattern.category === category)
      if (fallback !== undefined) {
        selected.add(fallback.id)
      }
    }
  }
  return patterns.filter((pattern) => selected.has(pattern.id))
}

const showError = (message) => {
  errorElement.textContent = message
  errorElement.hidden = message === ''
}

const main = async () => {
  try {
    const response = await callPlugin('patterns')
    const allPatterns = response.patterns ?? []
    const platformPatterns = platform === '' ? allPatterns : filterPatterns(allPatterns, platform)
    renderPatternPreviews(container, showAll ? platformPatterns : selectMinimal(platformPatterns))
  } catch (error) {
    showError(error instanceof Error ? error.message : String(error))
  }
}

void main()
