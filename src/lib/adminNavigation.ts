import { isBuiltInPage } from './builtInPages'
import { getPagePath, sortPagesByOrder, type OrderedPage } from './pageOrdering'
import { orderPersonalNavigationItems, orderSiteNavigationItems } from './siteNavigation'
import { STUDIO_ORIGIN } from './sites'

export type AdminNavigationPage = OrderedPage & { id: number | string; status?: string | null }

export type AdminNavigationItem = {
  label: string
  /** The address visitors see. */
  path: string
  /** Where it is edited in the admin. Missing for pages built in code. */
  admin?: `/${string}`
  note?: string
}

type AdminNavigationGroup = { title: string; description?: string; items: AdminNavigationItem[] }

const IN_CODE = 'Built in code'

/** Pages without a document in Pages: their content is a collection or a global. */
const CONTENT_PATHS: Record<string, `/${string}`> = {
  '/notes': '/collections/notes',
  '/photos': '/collections/photos',
  '/timeline': '/globals/timeline',
  '/working-together': '/globals/working-together',
}

/** gabrielvaldivia.com pages people reach from links instead of the menu. */
const UNLISTED_PAGES = [
  { label: 'About', path: '/about' },
  { label: 'Work', path: '/work' },
  { label: 'Photos', path: '/photos' },
  { label: 'People', path: '/people' },
  { label: 'Timeline', path: '/timeline' },
  { label: 'Chat', path: '/chat' },
  { label: 'Activity', path: '/activity' },
]

const STUDIO_PAGES = [
  { label: 'Home', path: '/' },
  { label: 'Work', path: '/work' },
  { label: 'Clients', path: '/clients' },
  { label: 'Playground', path: '/playground' },
  { label: 'Working together', path: '/working-together' },
  { label: 'Activity', path: '/activity' },
]

/** The pages of both sites, as the admin's Navigation lists them. */
export function getAdminNavigation(pages: AdminNavigationPage[]): AdminNavigationGroup[] {
  const byPath = new Map(pages.flatMap((page) => {
    const path = getPagePath(page.slug)
    return path ? [[path, page] as const] : []
  }))
  const pageAdmin = (path: string): `/${string}` | undefined => {
    const page = byPath.get(path)
    return page && `/collections/pages/${page.id}`
  }
  const item = ({ label, path }: { label: string; path: string }): AdminNavigationItem => {
    const admin = pageAdmin(path) ?? CONTENT_PATHS[path]
    return admin ? { label, path, admin } : { label, path, note: IN_CODE }
  }

  // The same steps as the site: getNavigationPages, then NavMenu.
  const published = sortPagesByOrder(pages.filter((page) => page.status !== 'draft')).flatMap((page) => {
    const url = getPagePath(page.slug)
    return url ? [{ label: page.title || page.slug || 'Untitled page', url }] : []
  })
  const menu = orderPersonalNavigationItems(orderSiteNavigationItems(published)).map(({ label, url }) => (
    url === STUDIO_ORIGIN
      ? { label, path: url.replace(/^https?:\/\//, ''), admin: '/globals/valdivia-works-home' as const }
      : item({ label, path: url })
  ))
  const drafts = pages
    .filter((page) => page.status === 'draft' && !isBuiltInPage(page.slug))
    .map((page) => ({ ...item({ label: page.title || page.slug || 'Untitled page', path: getPagePath(page.slug) || 'No path' }), note: 'Draft' }))

  return [
    { title: 'Menu', description: 'What gabrielvaldivia.com’s menu shows, in order.', items: menu },
    { title: 'Not in the menu', description: 'Pages gabrielvaldivia.com links to from elsewhere.', items: [...UNLISTED_PAGES.map(item), ...drafts] },
    {
      title: 'Valdivia Works',
      description: 'valdivia.works has no menu. It shares Work and Playground with gabrielvaldivia.com.',
      items: STUDIO_PAGES.map((page) => (page.path === '/' ? { ...page, admin: '/globals/valdivia-works-home' as const } : item(page))),
    },
  ]
}
