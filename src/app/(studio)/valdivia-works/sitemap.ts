import type { MetadataRoute } from 'next'
import { getPayload } from '@/lib/payload'
import { STUDIO_SITE } from '@/lib/sites'

export const revalidate = 3600

type SitemapEntry = MetadataRoute.Sitemap[number]

const STATIC_ROUTES: Array<{ path: string; changeFrequency: SitemapEntry['changeFrequency']; priority: number }> = [
  { path: '/', changeFrequency: 'weekly', priority: 1 },
  { path: '/work', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/working-together', changeFrequency: 'monthly', priority: 0.9 },
  { path: '/clients', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/playground', changeFrequency: 'weekly', priority: 0.6 },
  { path: '/activity', changeFrequency: 'daily', priority: 0.4 },
]

function lastModified(value: unknown) {
  if (typeof value !== 'string') return undefined
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? undefined : date
}

/** valdivia.works's sitemap: its own sections plus the shared case studies and side projects. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const payload = await getPayload()
  const [projects, sideProjects] = await Promise.all([
    payload.find({ collection: 'projects', where: { hide: { not_equals: true } }, pagination: false, depth: 0, select: { slug: true, updatedAt: true } }),
    payload.find({ collection: 'side-projects', pagination: false, depth: 0, select: { slug: true, updatedAt: true } }),
  ])
  const url = (path: string) => new URL(path, `${STUDIO_SITE.origin}/`).toString()

  return [
    ...STATIC_ROUTES.map(({ path, changeFrequency, priority }) => ({ url: url(path), changeFrequency, priority })),
    ...projects.docs.flatMap((project) => typeof project.slug === 'string' ? [{
      url: url(`/work/${encodeURIComponent(project.slug)}`),
      lastModified: lastModified(project.updatedAt),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    }] : []),
    ...sideProjects.docs.flatMap((project) => typeof project.slug === 'string' ? [{
      url: url(`/playground/${encodeURIComponent(project.slug)}`),
      lastModified: lastModified(project.updatedAt),
      changeFrequency: 'monthly' as const,
      priority: 0.5,
    }] : []),
  ]
}
