const PLUGIN_UID = 'com.example.my-onecomme-plugins.comment-patterns'
const PLUGIN_URL = `/api/plugins/${PLUGIN_UID}`
const ERROR_STATUS = 400

const isRecord = (value) => typeof value === 'object' && value !== null

const readPayload = async (response) => {
  try {
    return await response.json()
  } catch {
    throw new Error(`HTTP ${response.status}`)
  }
}

export const callPlugin = async (action, options = {}) => {
  const { body, method = 'GET' } = options
  const init = { headers: {}, method }
  if (body !== undefined) {
    init.headers['content-type'] = 'application/json'
    init.body = JSON.stringify(body)
  }
  const response = await fetch(`${PLUGIN_URL}?action=${action}`, init)
  const payload = await readPayload(response)
  const code =
    isRecord(payload) && typeof payload.code === 'number' ? payload.code : response.status
  if (code >= ERROR_STATUS) {
    const detail =
      isRecord(payload) && typeof payload.response === 'string' ? payload.response : `HTTP ${code}`
    throw new Error(detail)
  }
  return isRecord(payload) ? payload.response : undefined
}
