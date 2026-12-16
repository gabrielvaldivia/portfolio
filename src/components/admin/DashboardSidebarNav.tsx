import type { BasePayload, ServerProps } from 'payload'
import { formatAdminURL } from 'payload/shared'

import { getAdminSidebar, SIDEBAR_PAGE_SLUGS } from '@/lib/adminSidebar'

import { DashboardSidebarNavClient } from './DashboardSidebarNavClient'

/** The sidebar links some of gabrielvaldivia.com's pages, which are documents in Pages. */
async function personalPageIds(payload: BasePayload) {
  const { docs } = await payload.find({
    collection: 'pages',
    where: { slug: { in: SIDEBAR_PAGE_SLUGS } },
    depth: 0,
    pagination: false,
    select: { slug: true },
  })
  return new Map(docs.map((doc) => [doc.slug as string, doc.id]))
}

export async function DashboardSidebarNav({ payload, permissions }: ServerProps) {
  const adminRoute = payload.config.routes.admin
  const pageIds = permissions?.collections?.pages?.read
    ? await personalPageIds(payload)
    : new Map<string, number | string>()

  return (
    <DashboardSidebarNavClient
      sections={getAdminSidebar({ pageIds, permissions, toHref: (path) => formatAdminURL({ adminRoute, path }) })}
    />
  )
}
