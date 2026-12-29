// Runs with bun.
export interface AutoDeckState {
  current: { readonly id: string; readonly remaining: number } | null
  deck: string[]
}

const MAX_COMMENTS_PER_VARIETY = 3

const shuffle = (ids: readonly string[], random: () => number): string[] => {
  const copy = [...ids]
  const indices = [...copy.keys()].toReversed().slice(0, copy.length - 1)
  for (const index of indices) {
    const swapIndex = Math.floor(random() * (index + 1))
    const current = String(copy[index])
    const other = String(copy[swapIndex])
    copy[index] = other
    copy[swapIndex] = current
  }
  return copy
}

export const resetDeck = (state: AutoDeckState): void => {
  state.current = null
  state.deck = []
}

export const nextVarietyId = (
  ids: readonly string[],
  state: AutoDeckState,
  random: () => number,
): string | undefined => {
  if (state.current !== null && state.current.remaining > 0) {
    state.current = { id: state.current.id, remaining: state.current.remaining - 1 }
    return state.current.id
  }
  if (state.deck.length === 0) {
    state.deck = shuffle(ids, random)
  }
  const id = state.deck.shift()
  if (id === undefined) {
    return undefined
  }
  state.current = {
    id,
    remaining: 1 + Math.floor(random() * MAX_COMMENTS_PER_VARIETY) - 1,
  }
  return id
}
