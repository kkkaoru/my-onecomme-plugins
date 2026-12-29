import type { PatternComment } from './pattern-types'
// Runs with bun.
import { API_BASE } from './plugin-constants'
import { safeJsonParse } from './plugin-input'

export const sendSystemComment = async (
  serviceId: string,
  comment: PatternComment,
): Promise<{ readonly body: unknown; readonly ok: boolean; readonly status: number }> => {
  const response = await fetch(`${API_BASE}/comments/system`, {
    body: JSON.stringify({
      data: { message: comment.comment, name: comment.name, type: 'warning' },
      options: { asComment: true, speech: false, type: 'youtube' },
      serviceId,
    }),
    headers: { 'content-type': 'application/json' },
    method: 'POST',
  })
  const text = await response.text()
  const parsed = safeJsonParse(text)
  return { body: parsed ?? text, ok: response.ok, status: response.status }
}
