type HistoryEntry = { key: string; url: string | null }

/** The parts used here of the browser's Navigation API, which TypeScript doesn't type on window yet. */
export type TabHistory = {
  currentEntry: { index: number } | null
  entries: () => HistoryEntry[]
  traverseTo: (key: string) => { committed?: Promise<unknown>; finished?: Promise<unknown> }
}

const pathnameOf = (entry?: HistoryEntry) => (entry?.url ? new URL(entry.url).pathname : null)

/**
 * The page open before this one on the same site, from the tab's history
 * (window.navigation). Entries for other spots on this same page don't count,
 * and neither does anything before the visitor arrived from another site.
 */
export function findPreviousPage<T extends HistoryEntry>(entries: readonly T[], currentIndex: number): T | undefined {
  const current = pathnameOf(entries[currentIndex])
  return entries.slice(0, Math.max(currentIndex, 0)).findLast((entry) => {
    const pathname = pathnameOf(entry)
    return pathname !== null && pathname !== current
  })
}
