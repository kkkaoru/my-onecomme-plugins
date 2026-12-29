// Runs with bun.
// プラグイン REST API に届く本文を安全に読む。
export const errorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : String(error)

export const safeJsonParse = (text: string): unknown => {
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

export const readField = (value: unknown, key: string): unknown => {
  if (typeof value !== 'object' || value === null) {
    return undefined
  }
  const entry = Object.entries(value).find(([name]) => name === key)
  return entry?.[1]
}

export const readBody = (body: unknown): Record<string, unknown> => {
  const source = typeof body === 'string' ? safeJsonParse(body) : body
  if (typeof source !== 'object' || source === null) {
    return {}
  }
  const record: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(source)) {
    record[key] = value
  }
  return record
}

export const readString = (record: Record<string, unknown>, key: string): string => {
  const { [key]: value } = record
  return typeof value === 'string' ? value : ''
}

export const readIds = (
  body: Record<string, unknown>,
  patterns: readonly { readonly id: string }[],
): readonly string[] => {
  const { ids } = body
  if (Array.isArray(ids)) {
    return ids.filter((id): id is string => typeof id === 'string')
  }
  const { id } = body
  if (typeof id === 'string' && id !== '') {
    return [id]
  }
  return patterns.map((pattern) => pattern.id)
}

export const readCommentList = (payload: unknown): readonly unknown[] => {
  if (Array.isArray(payload)) {
    return payload
  }
  const comments = readField(payload, 'comments')
  return Array.isArray(comments) ? comments : []
}
