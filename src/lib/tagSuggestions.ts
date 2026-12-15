const key = (tag: string) => tag.trim().toLowerCase()

/** Every distinct tag used by these documents, ignoring case, in alphabetical order. */
export function collectTags(docs: unknown, fieldName: string): string[] {
  const tags = new Map<string, string>()
  for (const doc of Array.isArray(docs) ? docs : []) {
    const values = doc && typeof doc === 'object' ? (doc as Record<string, unknown>)[fieldName] : null
    for (const value of Array.isArray(values) ? values : []) {
      if (typeof value === 'string' && value.trim() && !tags.has(key(value))) tags.set(key(value), value.trim())
    }
  }
  return [...tags.values()].sort((a, b) => a.localeCompare(b))
}

/** Known tags containing the typed text, without the ones already chosen. Tags that start with it come first. */
export function matchTags(known: string[], query: string, chosen: string[]): string[] {
  const search = key(query)
  const taken = new Set(chosen.map(key))
  const matches = known.filter((tag) => !taken.has(key(tag)) && key(tag).includes(search))
  return [
    ...matches.filter((tag) => key(tag).startsWith(search)),
    ...matches.filter((tag) => !key(tag).startsWith(search)),
  ]
}

/** Reuse an existing tag's spelling, so typing "fintech" does not create a second "Fintech". */
export function matchSpelling(known: string[], tag: string): string {
  return known.find((existing) => key(existing) === key(tag)) ?? tag.trim()
}
