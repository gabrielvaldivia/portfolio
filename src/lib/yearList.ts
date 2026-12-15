export type YearListItem = {
  id: string
  title: string
  href?: string | null
  description?: string | null
  year?: string | null
}

export type EventListItem = YearListItem & { location?: string | null }

/** Newest year first, undated entries last. Entries keep their CMS order within a year. */
export function groupByYear<Item extends YearListItem>(items: Item[]) {
  const groups = new Map<string, Item[]>()
  for (const item of items) {
    const year = item.year || 'Other'
    groups.set(year, [...(groups.get(year) || []), item])
  }
  return [...groups]
    .sort(([a], [b]) => {
      if (a === 'Other') return 1
      if (b === 'Other') return -1
      return b.localeCompare(a)
    })
    .map(([year, entries]) => ({ year, entries }))
}

type AboutEntry = {
  id?: string | null
  title?: string | null
  url?: string | null
  event?: string | null
  location?: string | null
  year?: string | number | null
}

type AboutSection = {
  blockType?: string
  title?: string | null
  talks?: AboutEntry[] | null
  interviews?: AboutEntry[] | null
}

const ABOUT_LISTS = {
  talks: { blockType: 'aboutTalksSection', title: 'Talks' },
  interviews: { blockType: 'aboutInterviewsSection', title: 'Interviews' },
} as const

/**
 * gabrielvaldivia.com's Talks and Interviews pages list what is entered on the About page, newest first.
 * Entries go by their event or publication; what they were about, if known, is the description.
 */
export function aboutList(aboutSections: AboutSection[], list: keyof typeof ABOUT_LISTS): { title: string; items: EventListItem[] } {
  const { blockType, title } = ABOUT_LISTS[list]
  const section = aboutSections.find((candidate) => candidate.blockType === blockType)
  return {
    title: section?.title?.trim() || title,
    items: groupByYear((section?.[list] || []).filter((entry) => entry.event || entry.title).map((entry, index) => ({
      id: entry.id || `${list}-${index}`,
      title: (entry.event || entry.title) as string,
      href: entry.url || null,
      description: entry.event ? entry.title || null : null,
      location: entry.location || null,
      year: entry.year == null ? null : String(entry.year).trim(),
    }))).flatMap(({ entries }) => entries),
  }
}

/** A list the site menu opens in place, with its own page at `url`. */
export type MenuList = { title: string; url: string; items: { title: string; url: string }[] }

/** Entries in the order their page shows them, leaving out any without somewhere to go. */
export function menuListItems(items: YearListItem[]): MenuList['items'] {
  return groupByYear(items)
    .flatMap(({ entries }) => entries)
    .flatMap(({ title, href }) => (href ? [{ title, url: href }] : []))
}
