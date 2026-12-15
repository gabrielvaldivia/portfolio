import { WorkProjectGrid } from '@/components/WorkProjectGrid'
import { FitText } from '@/components/FitText'
import { buildPageMetadata } from '@/lib/pageMetadata'
import { withSiteSocialDefaults } from '@/lib/pageMetadataDefaults'
import { getPageBySlug, getProjects } from '@/lib/queries'
import type { Metadata } from 'next'
import { JsonLd } from '@/components/JsonLd'
import { getProjectWorkTags } from '@/lib/workTags'
import { absoluteSiteUrl, buildSiteStructuredData, websiteReference } from '@/lib/structuredData'
import type { Site } from '@/lib/sites'

export async function workIndexMetadata(): Promise<Metadata> {
  const page = await getPageBySlug('work')

  return withSiteSocialDefaults(buildPageMetadata(page, {
    fallbackTitle: 'Work',
    fallbackDescription: 'Selected projects and case studies',
    canonicalPath: '/work',
    markdownPath: '/work/index.md',
  }))
}

export async function WorkIndexPage({ site }: { site: Site }) {
  const { docs: projects } = await getProjects()
  const structuredData = buildSiteStructuredData([{
    '@type': 'CollectionPage',
    '@id': absoluteSiteUrl('/work#collection-page', site.origin),
    url: absoluteSiteUrl('/work', site.origin),
    name: 'Work',
    inLanguage: 'en-US',
    isPartOf: websiteReference(site.origin),
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: projects.flatMap((project: any, index: number) => project.slug ? [{
        '@type': 'ListItem',
        position: index + 1,
        name: project.title,
        url: absoluteSiteUrl(`/work/${encodeURIComponent(project.slug)}`, site.origin),
      }] : []),
    },
  }], site.origin, site.name)

  return (
    <>
      <JsonLd data={structuredData} />

      <section className="pb-20 px-5 tablet:px-10">
          <div className="pb-20">
            <h1 className="text-[34px] tablet:hidden">Work</h1>
            <div className="hidden tablet:block">
              <FitText className="font-heading" maxSize={120}>Work</FitText>
            </div>
          </div>
          <WorkProjectGrid
            projects={projects.map((project) => ({
              id: project.id,
              title: project.title,
              slug: project.slug,
              subtitle: project.subtitle,
              featuredImage: project.featuredImage,
              tags: getProjectWorkTags(project),
            }))}
          />
      </section>
    </>
  )
}
