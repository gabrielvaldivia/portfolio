export type ClientLogo = { id: string; name: string; url: string }

type ClientDoc = { id: number | string; name?: unknown; logo?: unknown }

/** Clients that have a logo, by name. Home shuffles them in the browser, since the page itself is cached. */
export function listClientLogos(clients: readonly ClientDoc[]): ClientLogo[] {
  return clients
    .flatMap(({ id, name, logo }) => {
      const url = logo && typeof logo === 'object' ? (logo as { url?: string | null }).url : null
      return typeof name === 'string' && name && url ? [{ id: String(id), name, url }] : []
    })
    .sort((a, b) => a.name.localeCompare(b.name))
}

export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const shuffled = [...items]
  for (let index = shuffled.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1))
    ;[shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]]
  }
  return shuffled
}

/**
 * Where a logo is at a given step. The logos are one queue that goes around: each
 * step shows the next ones, so none returns until all the others have been shown.
 * A hidden logo already waits in the place it will appear in next.
 */
export function clientLogoAt(index: number, { step, places, total }: { step: number; places: number; total: number }) {
  // How far back in the queue the logo is, counting from the first one on show.
  const turn = (at: number) => (((index - at * places) % total) + total) % total
  const now = turn(step)
  if (now < places) return { place: now, state: 'shown' } as const
  const before = turn(step - 1)
  if (step > 0 && before < places) return { place: before, state: 'leaving' } as const
  return { place: now % places, state: 'waiting' } as const
}
