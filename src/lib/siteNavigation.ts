import { STUDIO_ORIGIN, STUDIO_SITE } from './sites'
import { isStudioOnlyPath } from './studioRouting'

export type SiteNavigationItem = {
  label: string
  url: string
}

export type CollectionNavigationItem = SiteNavigationItem & {
  collectionSlug: 'notes' | 'photos'
  kind: 'collection'
}

export const notesNavigationItem = {
  collectionSlug: 'notes',
  kind: 'collection',
  label: 'Notes',
  url: '/notes',
} as const satisfies CollectionNavigationItem

export const photosNavigationItem = {
  collectionSlug: 'photos',
  kind: 'collection',
  label: 'Photos',
  url: '/photos',
} as const satisfies CollectionNavigationItem

export function orderSiteNavigationItems<T extends SiteNavigationItem>(items: readonly T[]) {
  const orderedItems: Array<T | CollectionNavigationItem> = items.filter(
    (item) => item.url !== '/playground',
  )

  if (!orderedItems.some((item) => item.url === notesNavigationItem.url)) {
    const workIndex = orderedItems.findIndex((item) => item.url === '/work')
    orderedItems.splice(
      workIndex >= 0 ? workIndex + 1 : orderedItems.length,
      0,
      notesNavigationItem,
    )
  }

  if (!orderedItems.some((item) => item.url === photosNavigationItem.url)) {
    const notesIndex = orderedItems.findIndex((item) => item.url === notesNavigationItem.url)
    orderedItems.splice(notesIndex >= 0 ? notesIndex + 1 : orderedItems.length, 0, photosNavigationItem)
  }

  return orderedItems
}

/** Pages gabrielvaldivia.com has but leaves out of its menu. The Home intro links to About, and valdivia.works shows the work. */
const PERSONAL_UNLISTED_PATHS = new Set(['/about', '/work', '/people', '/photos'])

const studioSiteNavigationItem: SiteNavigationItem = { label: STUDIO_SITE.name, url: STUDIO_ORIGIN }

/** Lists that follow Notes in gabrielvaldivia.com's menu. */
const personalListNavigationItems: SiteNavigationItem[] = [
  { label: 'Playground', url: '/playground' },
  { label: 'Interviews', url: '/interviews' },
  { label: 'Talks', url: '/talks' },
]

/** Always last in gabrielvaldivia.com's menu. */
const creditsNavigationItem: SiteNavigationItem = { label: 'Credits', url: '/credits' }

/** gabrielvaldivia.com's menu: the shared order with valdivia.works before Notes, its lists after and Credits last, without unlisted pages or valdivia.works-only sections. */
export function orderPersonalNavigationItems<T extends SiteNavigationItem>(items: readonly T[]): SiteNavigationItem[] {
  const placed = new Set([...personalListNavigationItems, creditsNavigationItem].map((item) => item.url))
  const pages = orderSiteNavigationItems(items)
    .filter((item) => !PERSONAL_UNLISTED_PATHS.has(item.url) && !placed.has(item.url) && !isStudioOnlyPath(item.url))
    .flatMap((item) => (item.url === notesNavigationItem.url ? [studioSiteNavigationItem, item, ...personalListNavigationItems] : [item]))
  return [...pages, creditsNavigationItem]
}

export const workingTogetherNavigationItem = {
  label: 'Working together',
  url: '/working-together',
} as const satisfies SiteNavigationItem

/** The CMS pages valdivia.works lists in its menu; Playground stays linked from About. */
const STUDIO_MENU_PATHS = new Set(['/', '/about', '/work', '/clients'])

export const studioFallbackNavigationItems: SiteNavigationItem[] = [
  { label: 'Home', url: '/' },
  { label: 'About', url: '/about' },
  { label: 'Work', url: '/work' },
  { label: 'Clients', url: '/clients' },
]

/**
 * valdivia.works keeps the CMS order and titles of its sections, then Working
 * together. Without any of those pages in the CMS it falls back to defaults.
 */
export function orderStudioNavigationItems<T extends SiteNavigationItem>(items: readonly T[]) {
  const studioItems: SiteNavigationItem[] = items.filter((item) => STUDIO_MENU_PATHS.has(item.url))
  const orderedItems = studioItems.length ? studioItems : [...studioFallbackNavigationItems]
  if (!orderedItems.some((item) => item.url === workingTogetherNavigationItem.url)) {
    orderedItems.push(workingTogetherNavigationItem)
  }
  return orderedItems
}
