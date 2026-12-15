import { Link } from '@payloadcms/ui'
import type { UIFieldServerProps } from 'payload'
import { formatAdminURL } from 'payload/shared'

type Source = { before: string; label: string; after?: string } & ({ collection: string } | { page: string })

/** Where each page's content is edited, for pages that show content kept elsewhere. */
const sources: Record<string, Source> = {
  about: { before: 'About shows the portrait, intro and bio from ', label: 'Home', after: '.', page: 'home' },
  work: { before: 'This page lists the projects in ', label: 'Work', after: '. Its heading is fixed; only its SEO is edited here.', collection: 'projects' },
  playground: { before: 'This page lists the projects in ', label: 'Playground', after: '. Its heading is fixed; only its SEO is edited here.', collection: 'side-projects' },
  clients: { before: 'The list comes from ', label: 'Clients', after: '.', collection: 'clients' },
  people: { before: 'The list comes from ', label: 'People', after: '.', collection: 'people' },
}

export async function PageContentSource({ data, payload }: UIFieldServerProps) {
  const source = sources[String(data?.slug)]
  if (!source) return null

  let path: `/${string}`
  if ('collection' in source) {
    path = `/collections/${source.collection}`
  } else {
    const { docs } = await payload.find({
      collection: 'pages',
      where: { slug: { equals: source.page } },
      depth: 0,
      limit: 1,
      pagination: false,
      select: { slug: true },
    })
    path = docs[0] ? `/collections/pages/${docs[0].id}` : '/collections/pages'
  }

  return (
    <p className="page-content-source">
      {source.before}
      <Link href={formatAdminURL({ adminRoute: payload.config.routes.admin, path })} prefetch={false}>{source.label}</Link>
      {source.after}
    </p>
  )
}
