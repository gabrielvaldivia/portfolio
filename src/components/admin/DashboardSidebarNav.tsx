import type { BasePayload, SanitizedPermissions, ServerProps } from 'payload'
import { formatAdminURL } from 'payload/shared'

import {
  DashboardSidebarNavClient,
  type DashboardSidebarIconKey,
  type DashboardSidebarNavItem,
  type DashboardSidebarNavSection,
} from './DashboardSidebarNavClient'

type PersonalPage = 'home' | 'about' | 'interviews' | 'talks' | 'chat'

type NavEntry = {
  icon: DashboardSidebarIconKey
  label: string
} & ({ collection: string } | { global: string } | { page: PersonalPage })

/**
 * Sections of the admin by site. gabrielvaldivia.com's follow its menu, then its
 * other pages, then what visitors send. Shared content is used by both sites.
 */
const personalEntries: NavEntry[] = [
  { icon: 'page', label: 'Home', page: 'home' },
  { icon: 'notes', label: 'Notes', collection: 'notes' },
  { icon: 'interviews', label: 'Interviews', page: 'interviews' },
  { icon: 'talks', label: 'Talks', page: 'talks' },
  { icon: 'page', label: 'About', page: 'about' },
  { icon: 'photos', label: 'Photos', collection: 'photos' },
  { icon: 'people', label: 'People', collection: 'people' },
  { icon: 'timeline', label: 'Timeline', global: 'timeline' },
  { icon: 'chat', label: 'Chat', page: 'chat' },
  { icon: 'conversations', label: 'Conversations', collection: 'conversations' },
  { icon: 'subscribers', label: 'Subscribers', collection: 'note-subscribers' },
]

const studioEntries: NavEntry[] = [
  { icon: 'page', label: 'Home', global: 'valdivia-works-home' },
  { icon: 'clients', label: 'Clients', collection: 'clients' },
  { icon: 'services', label: 'Working together', global: 'working-together' },
  { icon: 'settings', label: 'Settings', global: 'valdivia-works' },
]

const sharedEntries: NavEntry[] = [
  { icon: 'projects', label: 'Work', collection: 'projects' },
  { icon: 'sideProjects', label: 'Playground', collection: 'side-projects' },
  { icon: 'pages', label: 'Navigation', collection: 'pages' },
  { icon: 'services', label: 'Services', collection: 'services' },
  { icon: 'media', label: 'Media', collection: 'media' },
]

function canRead(permissions: SanitizedPermissions | undefined, entry: NavEntry) {
  if ('global' in entry) return Boolean(permissions?.globals?.[entry.global]?.read)
  return Boolean(permissions?.collections?.['collection' in entry ? entry.collection : 'pages']?.read)
}

/** The sidebar links some of gabrielvaldivia.com's pages, which are documents in Pages. */
async function personalPageIds(payload: BasePayload) {
  const { docs } = await payload.find({
    collection: 'pages',
    where: { slug: { in: personalEntries.flatMap((entry) => ('page' in entry ? [entry.page] : [])) } },
    depth: 0,
    pagination: false,
    select: { slug: true },
  })
  return new Map(docs.map((doc) => [doc.slug as string, doc.id]))
}

function entryPath(entry: NavEntry, pageIds: Map<string, number | string>): `/${string}` {
  if ('global' in entry) return `/globals/${entry.global}`
  if ('collection' in entry) return `/collections/${entry.collection}`
  const id = pageIds.get(entry.page)
  // Without the page, open the list so it can be found or created.
  return id === undefined ? '/collections/pages' : `/collections/pages/${id}`
}

function entryId(sectionId: string, entry: NavEntry) {
  const key = 'global' in entry ? entry.global : 'collection' in entry ? entry.collection : entry.page
  return `${sectionId}-${key}`
}

export async function DashboardSidebarNav({ payload, permissions }: ServerProps) {
  const adminRoute = payload.config.routes.admin
  const pageIds = canRead(permissions, { icon: 'page', label: 'Home', page: 'home' })
    ? await personalPageIds(payload)
    : new Map<string, number | string>()

  const items = (sectionId: string, entries: NavEntry[]): DashboardSidebarNavItem[] =>
    entries
      .filter((entry) => canRead(permissions, entry))
      .map((entry) => ({
        href: formatAdminURL({ adminRoute, path: entryPath(entry, pageIds) }),
        icon: entry.icon,
        id: entryId(sectionId, entry),
        label: entry.label,
      }))

  const sections: DashboardSidebarNavSection[] = [
    {
      id: 'recent',
      items: [
        {
          href: formatAdminURL({ adminRoute, path: '' }),
          icon: 'recent',
          id: 'recent',
          label: 'Recent',
          match: 'exact',
        },
      ],
    },
    { id: 'personal', label: 'gabrielvaldivia.com', items: items('personal', personalEntries) },
    { id: 'studio', label: 'Valdivia Works', items: items('studio', studioEntries) },
    { id: 'shared', label: 'Shared', items: items('shared', sharedEntries) },
  ]

  return <DashboardSidebarNavClient sections={sections.filter((section) => section.items.length > 0)} />
}
