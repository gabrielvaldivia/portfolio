import type { SanitizedPermissions } from 'payload'

export type AdminSidebarIcon =
  | 'chat'
  | 'clients'
  | 'interviews'
  | 'media'
  | 'notes'
  | 'page'
  | 'people'
  | 'photos'
  | 'projects'
  | 'recent'
  | 'services'
  | 'settings'
  | 'sideProjects'
  | 'talks'
  | 'timeline'

export type AdminSidebarTab = { href: string; label: string }

export type AdminSidebarItem = {
  href: string
  icon: AdminSidebarIcon
  id: string
  label: string
  match?: 'exact' | 'section'
  /** Views that share this row. The header switches between them. */
  tabs?: AdminSidebarTab[]
}

export type AdminSidebarSection = { id: string; label?: string; items: AdminSidebarItem[] }

type Target = { collection: string } | { global: string } | { page: PersonalPage }
type PersonalPage = 'home' | 'interviews' | 'talks' | 'chat'
type Entry = { icon: AdminSidebarIcon; label: string } & (Target | { tabs: ({ label: string } & Target)[] })

/**
 * Sections of the admin by site. Personal follows gabrielvaldivia.com's menu, then
 * its other pages. Both sites show Work and Playground, each listed under the site
 * it is mostly for. Shared holds what both draw on. The list of every page,
 * /collections/pages, has no row.
 */
const sections: { id: string; label: string; entries: Entry[] }[] = [
  {
    id: 'personal',
    label: 'Personal',
    entries: [
      { icon: 'page', label: 'Home', page: 'home' },
      {
        icon: 'notes',
        label: 'Notes',
        tabs: [
          { label: 'Notes', collection: 'notes' },
          { label: 'Subscribers', collection: 'note-subscribers' },
        ],
      },
      { icon: 'sideProjects', label: 'Playground', collection: 'side-projects' },
      { icon: 'interviews', label: 'Interviews', page: 'interviews' },
      { icon: 'talks', label: 'Talks', page: 'talks' },
      { icon: 'photos', label: 'Photos', collection: 'photos' },
      { icon: 'timeline', label: 'Timeline', global: 'timeline' },
      {
        icon: 'chat',
        label: 'Chat',
        tabs: [
          { label: 'Conversations', collection: 'conversations' },
          { label: 'Settings', page: 'chat' },
        ],
      },
    ],
  },
  {
    id: 'studio',
    label: 'Valdivia Works',
    entries: [
      { icon: 'page', label: 'Home', global: 'valdivia-works-home' },
      { icon: 'projects', label: 'Work', collection: 'projects' },
      { icon: 'clients', label: 'Clients', collection: 'clients' },
      { icon: 'services', label: 'Working together', global: 'working-together' },
      { icon: 'settings', label: 'Settings', global: 'valdivia-works' },
    ],
  },
  {
    id: 'shared',
    label: 'Shared',
    entries: [
      { icon: 'people', label: 'People', collection: 'people' },
      { icon: 'services', label: 'Services', collection: 'services' },
      { icon: 'media', label: 'Media', collection: 'media' },
    ],
  },
]

const targets = (entry: Entry): Target[] => ('tabs' in entry ? entry.tabs : [entry])

/** The gabrielvaldivia.com pages the sidebar links. They are documents in Pages. */
export const SIDEBAR_PAGE_SLUGS = sections.flatMap((section) => (
  section.entries.flatMap(targets).flatMap((target) => ('page' in target ? [target.page] : []))
))

function canRead(permissions: SanitizedPermissions | undefined, target: Target) {
  if ('global' in target) return Boolean(permissions?.globals?.[target.global]?.read)
  return Boolean(permissions?.collections?.['collection' in target ? target.collection : 'pages']?.read)
}

export function getAdminSidebar({ pageIds, permissions, toHref }: {
  pageIds: Map<string, number | string>
  permissions: SanitizedPermissions | undefined
  toHref: (path: '' | `/${string}`) => string
}): AdminSidebarSection[] {
  const href = (target: Target) => {
    if ('global' in target) return toHref(`/globals/${target.global}`)
    if ('collection' in target) return toHref(`/collections/${target.collection}`)
    const id = pageIds.get(target.page)
    // Without the page, open the list so it can be found or created.
    return toHref(id === undefined ? '/collections/pages' : `/collections/pages/${id}`)
  }

  const item = (sectionId: string, entry: Entry): AdminSidebarItem[] => {
    const { icon, label } = entry
    const id = `${sectionId}-${label.toLowerCase().replace(/\s+/g, '-')}`
    if (!('tabs' in entry)) return canRead(permissions, entry) ? [{ href: href(entry), icon, id, label }] : []

    const tabs = entry.tabs
      .filter((tab) => canRead(permissions, tab) && !('page' in tab && !pageIds.has(tab.page)))
      .map((tab) => ({ href: href(tab), label: tab.label }))
    if (tabs.length === 0) return []
    return [{ href: tabs[0].href, icon, id, label, ...(tabs.length > 1 && { tabs }) }]
  }

  return [
    { id: 'recent', items: [{ href: toHref(''), icon: 'recent' as const, id: 'recent', label: 'Recent', match: 'exact' as const }] },
    ...sections.map(({ id, label, entries }) => ({ id, label, items: entries.flatMap((entry) => item(id, entry)) })),
  ].filter((section) => section.items.length > 0)
}

const withoutTrailingSlash = (path: string) => (path.endsWith('/') && path !== '/' ? path.slice(0, -1) : path)

/**
 * The row for the current page, and the tabs its header shows. When several rows
 * contain the page, the most specific one wins so only one is highlighted. A document
 * inside a tab keeps its own title in the header.
 */
export function getActiveSidebarItem(pathname: string, sidebar: AdminSidebarSection[]) {
  const path = withoutTrailingSlash(pathname)
  const [active] = sidebar
    .flatMap((section) => section.items)
    .flatMap((item) => (item.tabs ?? [item]).map(({ href }) => ({ item, href: withoutTrailingSlash(href) })))
    .filter(({ item, href }) => path === href || (item.match !== 'exact' && path.startsWith(`${href}/`)))
    .sort((a, b) => b.href.length - a.href.length)

  if (!active) return undefined
  return { id: active.item.id, href: active.href, tabs: active.href === path ? active.item.tabs : undefined }
}
