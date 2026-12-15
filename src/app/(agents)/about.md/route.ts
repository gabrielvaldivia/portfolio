import { getPageBySlug, getSideProjects } from '@/lib/queries'
import { absoluteSiteUrl } from '@/lib/structuredData'
import {
  markdownDocument,
  markdownListItem,
  markdownResponse,
  lexicalToMarkdown,
} from '@/lib/agentMarkdown'

export const revalidate = 3600

function linkedItem(item: Record<string, any>) {
  const label = item.title || item.event || ''
  if (!label) return ''
  const details = [item.duration, item.title ? item.event : '', item.location, item.year].filter(Boolean).join(' · ')
  return item.url
    ? markdownListItem(label, item.url, details)
    : `- ${label}${details ? ` — ${details}` : ''}`
}

/** A list from one of the pages it is edited on, or nothing when that page is empty. */
function listSection(heading: string, items: unknown) {
  const list = Array.isArray(items) ? items.map(linkedItem).filter(Boolean).join('\n') : ''
  return list ? `## ${heading}\n\n${list}` : null
}

export async function GET() {
  const [home, about, talks, interviews, sideProjectsResult] = await Promise.all([
    getPageBySlug('home'),
    getPageBySlug('about'),
    getPageBySlug('talks'),
    getPageBySlug('interviews'),
    getSideProjects(),
  ])
  const bio = [home?.intro, home?.bio].map(lexicalToMarkdown).filter(Boolean).join('\n\n')
  const patents = (Array.isArray(about?.patents) ? about.patents : []).map((patent: Record<string, any>) => (
    patent.url
      ? markdownListItem(patent.title, patent.url, patent.patentId)
      : `- ${patent.title}${patent.patentId ? ` — ${patent.patentId}` : ''}`
  )).join('\n')
  const playground = sideProjectsResult.docs.slice(0, 5).flatMap((project) => (
    project.slug
      ? [markdownListItem(project.title, absoluteSiteUrl(`/playground/${project.slug}`), project.description)]
      : []
  )).join('\n')

  const markdown = markdownDocument('About Gabriel Valdivia', [
    `Canonical page: ${absoluteSiteUrl('/about')}`,
    bio ? `## Bio\n\n${bio}` : null,
    listSection('Talks', talks?.talks),
    listSection('Interviews', interviews?.interviews),
    patents ? `## Patents\n\n${patents}` : null,
    playground ? `## Selected playground projects\n\n${playground}` : null,
    '## Contact\n\n- Email: [gabe@valdivia.works](mailto:gabe@valdivia.works)',
  ])

  return markdownResponse(markdown, { htmlPath: '/about' })
}
