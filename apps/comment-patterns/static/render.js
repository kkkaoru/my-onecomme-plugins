import { renderPreview } from './preview.js'

const CATEGORY_LABELS = {
  attribute: '属性',
  badge: 'バッジ',
  basic: '基本',
  gift: 'ギフト',
  icon: 'アイコン',
  length: '文字数',
  name: '名前',
  paid: 'スパチャ',
  special: '特殊',
  sticker: 'スタンプ',
}
const JSON_INDENT = 2
const MAX_VISIBLE_LOGS = 100
const TIME_START = 11
const TIME_END = 19

const createPatternHeader = (pattern) => {
  const head = document.createElement('div')
  head.className = 'cp-card-head'
  const title = document.createElement('h3')
  title.textContent = pattern.label
  const category = document.createElement('span')
  category.className = 'cp-card-category'
  category.textContent = CATEGORY_LABELS[pattern.category] ?? pattern.category
  const description = document.createElement('p')
  description.className = 'cp-card-description'
  description.textContent = `${pattern.id}: ${pattern.description}`
  head.append(title, category, description)
  return head
}

const createPatternActions = (pattern, onSend) => {
  const actions = document.createElement('div')
  actions.className = 'cp-card-actions'
  const json = document.createElement('pre')
  json.className = 'cp-json'
  json.hidden = true
  json.textContent = JSON.stringify(pattern.comment, null, JSON_INDENT)
  const sendButton = document.createElement('button')
  sendButton.type = 'button'
  sendButton.textContent = '送信'
  sendButton.addEventListener('click', () => {
    onSend([pattern.id])
  })
  const jsonButton = document.createElement('button')
  jsonButton.type = 'button'
  jsonButton.textContent = 'JSON'
  jsonButton.addEventListener('click', () => {
    json.hidden = !json.hidden
  })
  actions.append(sendButton, jsonButton)
  return { actions, json }
}

const createPatternCard = (pattern, onSend) => {
  const card = document.createElement('article')
  card.className = 'cp-card'
  const header = createPatternHeader(pattern)
  const { actions, json } = createPatternActions(pattern, onSend)
  header.append(actions)
  const preview = document.createElement('div')
  preview.className = 'cp-preview'
  preview.append(renderPreview(pattern.comment))
  card.append(header, preview, json)
  return card
}

export const renderPatterns = (container, patterns, onSend) => {
  container.replaceChildren(...patterns.map((pattern) => createPatternCard(pattern, onSend)))
}

const createPreviewCard = (pattern) => {
  const card = document.createElement('article')
  card.className = 'cp-card cp-card--preview'
  const preview = document.createElement('div')
  preview.className = 'cp-preview'
  preview.append(renderPreview(pattern.comment))
  card.append(preview)
  return card
}

export const renderPatternPreviews = (container, patterns) => {
  container.replaceChildren(...patterns.map((pattern) => createPreviewCard(pattern)))
}

export const renderServiceSelect = (select, services, serviceId) => {
  const options = services.length === 0 ? [{ id: serviceId, name: '（枠なし）' }] : services
  select.replaceChildren(
    ...options.map((service) => {
      const option = document.createElement('option')
      option.value = typeof service.id === 'string' ? service.id : ''
      option.textContent = typeof service.name === 'string' ? service.name : option.value
      return option
    }),
  )
  select.value = serviceId
}

export const renderLog = (log, entries) => {
  const visible = entries.slice(-MAX_VISIBLE_LOGS).toReversed()
  log.replaceChildren(
    ...visible.map((entry) => {
      const item = document.createElement('p')
      item.className = entry.level === 'error' ? 'cp-log-error' : ''
      item.textContent = `${entry.time.slice(TIME_START, TIME_END)} [${entry.event}] ${entry.message}`
      return item
    }),
  )
}

export const renderDebugState = (element, info) => {
  element.textContent = [
    `platform: ${info.platform}`,
    `varietyCount: ${String(info.varietyCount)}`,
    `commentsPerSecond: ${String(info.commentsPerSecond)}`,
    `intervalMs: ${String(info.intervalMs)}`,
    `autoMode: ${String(info.autoMode)}`,
    `serviceId: ${info.serviceId || '（未設定）'}`,
    `apiReachable: ${String(info.apiReachable)}`,
    `receivedCount: ${String(info.receivedCount)}`,
    `logCount: ${String(info.logCount)}`,
  ].join('\n')
}
