// Runs with bun.
import { readCommentList, readField } from './plugin-input'

export interface CommentEventState {
  receivedCount: number
}

export type CommentLog = (message: string, data: unknown) => void

export const onCommentsEvent = (
  type: string,
  payload: unknown,
  state: CommentEventState,
  log: CommentLog,
): void => {
  if (type !== 'comments') {
    return
  }
  const comments = readCommentList(payload)
  state.receivedCount += comments.length
  for (const comment of comments) {
    const data = readField(comment, 'data')
    const message = `${String(readField(data, 'name'))}: ${String(readField(data, 'comment'))}`
    log(message, data)
  }
}
