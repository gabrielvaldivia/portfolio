import type { BasePayload, SanitizedPermissions, ServerProps } from 'payload'
import { formatAdminURL } from 'payload/shared'

import {
  DashboardSidebarNavClient,
  type DashboardSidebarIconKey,
  type DashboardSidebarNavItem,
  type DashboardSidebarNavSection,
} from './DashboardSidebarNavClient'

type NavEntry = {
  icon: DashboardSidebarIconKey
  label: string
} & ({ collection: string } | { global: string } | { page: 'home' | 'about' })

/** Sections of the admin by site. Shared content is used by both sites. */
const personalEntries: NavEntry[] = [
  { icon: 'page', label: 'Home', page: 'home' },
  { icon: 'page', label: 'About', page: 'about' },
  { icon: 'notes', label: 'Notes', collection: 'notes' },
  { icon: 'photos', label: 'Photos', collection: 'photos' },
  { icon: 'timeline', label: 'Timeline', global: 'timeline' },
  { icon: 'people', label: 'People', collection: 'people' },
  { icon: 'subscribers', label: 'Subscribers', collection: 'note-subscribers' },
  { icon: 'conversations', label: 'Conversations', collection: 'conversations' },
]

const studioEntries: NavEntry[] = [
  { icon: 'page', label: 'Home', global: 'valdivia-works-home' },
  { icon: 'page', label: 'About', global: 'valdivia-works-about' },
  { icon: 'clients', label: 'Clients', collection: 'clients' },
  { icon: 'services', label: 'Working together', global: 'working-together' },
  { icon: 'settings', label: 'Settings', global: 'valdivia-works' },
]

const sharedEntries: NavEntry[] = [
  { icon: 'projects', label: 'Projects', collection: 'projects' },
  { icon: 'sideProjects', label: 'Playground', collection: 'side-projects' },
  { icon: 'pages', label: 'Navigation', collection: 'pages' },
  { icon: 'services', label: 'Services', collection: 'services' },
  { icon: 'media', label: 'Media', collection: 'media' },
]

function canRead(permissions: SanitizedPermissions | undefined, entry: NavEntry) {
  if ('global' in entry) return Boolean(permissions?.globals?.[entry.global]?.read)
  return Boolean(permissions?.collections?.['collection' in entry ? entry.collection : 'pages']?.read)
}

/** gabrielvaldivia.com's Home and About are documents in Pages. */
async function personalPageIds(payload: BasePayload) {
  const { docs } = await payload.find({
    collection: 'pages',
    where: { slug: { in: ['home', 'about'] } },
    depth: 0,
    limit: 2,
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
