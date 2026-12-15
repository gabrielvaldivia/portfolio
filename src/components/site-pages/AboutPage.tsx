
import { getAboutPagePortraits } from '@/lib/aboutBio'
import { lexicalToPlainText } from '@/lib/agentMarkdown'
import { AboutBio } from '@/components/AboutBio'
import { AboutContinuity, AboutSharedElement } from '@/components/AboutContinuity'
import { PersonalIntro } from '@/components/PersonalIntro'
import { Container } from '@/components/Container'
import { FitText } from '@/components/FitText'
import { PayloadImage } from '@/components/PayloadImage'
import { getPageBySlug, getSideProjects } from '@/lib/queries'
import { getStudioAboutPages } from '@/lib/studioContent'
import type { Site } from '@/lib/sites'
import type { ReactNode } from 'react'
import Link from 'next/link'
import { HoverArrow, HoverChevron } from '@/components/Icons'
import { SprayPaintPortrait } from '@/components/SprayPaintPortrait'
import { cn } from '@/lib/cn'
import { JsonLd } from '@/components/JsonLd'
import { absoluteSiteUrl, buildSiteStructuredData, personReference, websiteReference } from '@/lib/structuredData'

const PUBLIC_CMS_API = 'https://www.gabrielvaldivia.com/api'

async function getPublicAboutPreview() {
  const request = async (path: string) => {
    const response = await fetch(`${PUBLIC_CMS_API}${path}`, { cache: 'no-store' })
    if (!response.ok) throw new Error(`Public CMS request failed with ${response.status}`)
    return response.json()
  }

  const [aboutResult, sideProjectsResult, homeResult] = await Promise.all([
    request('/pages?where%5Bslug%5D%5Bequals%5D=about&depth=2&limit=1'),
    request('/side-projects?sort=order&depth=2&limit=100'),
    request('/pages?where%5Bslug%5D%5Bequals%5D=home&depth=1&limit=1'),
  ])

  return {
    aboutPage: aboutResult.docs?.[0] || null,
    homePage: homeResult.docs?.[0] || null,
    sideProjects: sideProjectsResult.docs || [],
  }
}

function AboutSection({
  id,
  title,
  children,
  alignBaseline = true,
  aside,
  className,
}: {
  id?: string
  title: string
  children: ReactNode
  alignBaseline?: boolean
  aside?: ReactNode
  className?: string
}) {
  return (
    <div id={id} className={cn(
      'grid grid-cols-1 gap-6 scroll-mt-8 tablet:grid-cols-6 tablet:gap-10',
      alignBaseline ? 'tablet:items-baseline' : 'tablet:items-start',
      className,
    )}>
      <div className="tablet:col-span-2">
        {aside || <h2 className="sticky top-5 text-balance">{title}</h2>}
      </div>
      <div className="tablet:col-span-4">
        {children}
      </div>
    </div>
  )
}

async function getAboutPages(site: Site) {
  if (site.key === 'studio') return getStudioAboutPages()
  const [aboutPage, homePage] = await Promise.all([getPageBySlug('about'), getPageBySlug('home')])
  return { aboutPage, homePage }
}

/** The About page of either site. valdivia.works reads its own sections from the Valdivia Works global. */
export async function AboutPage({ site }: { site: Site }) {
  const [{ aboutPage: localPage, homePage }, sideProjectsResult] = await Promise.all([
    getAboutPages(site),
    getSideProjects(),
  ])
  const missingLocally = site.key === 'studio' ? !(localPage?.aboutSections as unknown[] | undefined)?.length : !localPage
  const publicPreview = process.env.NODE_ENV === 'development' && missingLocally
    ? await getPublicAboutPreview().catch((error) => {
        console.error('Public about preview unavailable.', error)
        return null
      })
    : null
  const page = missingLocally && publicPreview?.aboutPage ? publicPreview.aboutPage : localPage
  const sideProjects = (sideProjectsResult.docs.length
    ? sideProjectsResult.docs
    : publicPreview?.sideProjects || []) as any[]
  const aboutSections = (page?.aboutSections as any[]) || []
  const homeSource = site.key === 'studio' && publicPreview?.homePage && !(homePage?.sections as unknown[] | undefined)?.length
    ? publicPreview.homePage
    : homePage || publicPreview?.homePage
  const homeSections = (homeSource?.sections || []) as any[]
  const { image: portraitImage, darkImage } = getAboutPagePortraits(
    aboutSections.find((section: any) => section.blockType === 'aboutBioSection'),
    homeSections.find((section: any) => section.blockType === 'aboutSection'),
  )
  // Match the JSON-LD to the headline the page shows: Home's intro on gabrielvaldivia.com, the bio title on valdivia.works.
  const bioSection = aboutSections.find((section: any) => section.blockType === 'aboutBioSection')
  const homeIntro = site.key === 'personal' ? homeSections.find((section: any) => section.blockType === 'intro') : null
  const bioHeading = lexicalToPlainText(homeIntro?.text) || bioSection?.title
  const structuredData = buildSiteStructuredData([{
    '@type': 'ProfilePage',
    '@id': absoluteSiteUrl('/about#profile-page', site.origin),
    url: absoluteSiteUrl('/about', site.origin),
    name: 'About',
    ...(typeof bioHeading === 'string' && bioHeading.trim() ? { description: bioHeading.trim() } : {}),
    inLanguage: 'en-US',
    isPartOf: websiteReference(site.origin),
    mainEntity: personReference(site.origin),
  }], site.origin, site.name)

  // gabrielvaldivia.com's About is Home's intro with the bio open. Home lists the talks and projects.
  if (site.key === 'personal') {
    return (
      <>
        <JsonLd data={structuredData} />
        <PersonalIntro
          siteName={site.name}
          text={homeIntro?.text}
          bio={bioSection?.bio}
          portraits={{ image: portraitImage, darkImage }}
          className="pb-20 tablet:pb-40 desktop:pt-12"
        />
      </>
    )
  }

  const renderMediaList = (items: any[]) => (
    <div className="flex flex-col gap-8">
      {items.map((item: any, i: number) => {
        const thumb = item.thumbnail as any
        return (
          <div key={i} className="flex flex-col tablet:flex-row tablet:items-center gap-3 tablet:gap-6 group">
            {thumb?.url && (
              item.url ? (
                <a href={item.url} target="_blank" rel="noopener noreferrer" className="w-full tablet:w-52 tablet:shrink-0 aspect-video rounded-lg overflow-hidden border border-border relative block">
                  <PayloadImage media={thumb} alt={thumb.alt || item.title} fill className="object-cover object-center" sizes="(min-width: 768px) 208px, 100vw" />
                  {item.duration && (
                    <span className="absolute bottom-1.5 right-1.5 bg-black/75 text-text-on-media-strong text-[13px] tablet:text-sm font-mono px-1.5 py-0.5 rounded uppercase">{item.duration}</span>
                  )}
                </a>
              ) : (
                <div className="w-full tablet:w-52 tablet:shrink-0 aspect-video rounded-lg overflow-hidden border border-border relative">
                  <PayloadImage media={thumb} alt={thumb.alt || item.title} fill className="object-cover object-center" sizes="(min-width: 768px) 208px, 100vw" />
                  {item.duration && (
                    <span className="absolute bottom-1.5 right-1.5 bg-black/75 text-text-on-media-strong text-[13px] tablet:text-sm font-mono px-1.5 py-0.5 rounded uppercase">{item.duration}</span>
                  )}
                </div>
              )
            )}
            <div className="tablet:flex-1">
              {item.url ? (
                <a href={item.url} target="_blank" rel="noopener noreferrer" className="hover:opacity-60 transition-colors">
                  <h3 className="heading-4 inline">{item.title}<HoverArrow /></h3>
                </a>
              ) : (
                <h3 className="heading-4">{item.title}</h3>
              )}
              <p className="text-text-muted" style={{ marginTop: '8px' }}>{item.event}{item.year && `, ${item.year}`}</p>
            </div>
          </div>
        )
      })}
    </div>
  )

  const renderPlayground = (section: any) => {
    const limit = typeof section.itemLimit === 'number' && section.itemLimit > 0 ? section.itemLimit : 5
    const projects = sideProjects.slice(0, limit)
    if (projects.length === 0) return null

    return (
      <AboutSection title={section.title || 'Playground'}>
        <div className="flex flex-col gap-8">
          {projects.map((project: any, i: number) => {
            const href = project.slug ? `/playground/${project.slug}` : null
            return href ? (
              <Link key={i} href={href} className="flex flex-col tablet:flex-row tablet:items-center gap-3 tablet:gap-6 group hover:opacity-60 transition-colors">
                <div className="flex flex-col tablet:flex-row tablet:flex-1 tablet:items-baseline gap-1 tablet:gap-4">
                  <h3 className="heading-4">{project.title}</h3>
                  {project.description && (
                    <p className="text-text-muted inline-flex items-baseline gap-2">{project.description}<HoverChevron /></p>
                  )}
                </div>
              </Link>
            ) : (
              <div key={i} className="flex flex-col tablet:flex-row tablet:items-center gap-3 tablet:gap-6">
                <div className="flex flex-col tablet:flex-row tablet:flex-1 tablet:items-baseline gap-1 tablet:gap-4">
                  <h3 className="heading-4">{project.title}</h3>
                  {project.description && (
                    <p className="text-text-muted">{project.description}</p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
        <Link href="/playground" className="text-text-body hover:opacity-50 transition-opacity inline-flex items-center gap-2 mt-8">
          {section.linkText || 'View all'}
          <svg className="shrink-0 translate-y-[1px]" width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M6 4l4 4-4 4" /></svg>
        </Link>
      </AboutSection>
    )
  }

  const renderSection = (section: any) => {
    switch (section.blockType) {
      case 'aboutBioSection': {
        return (
          <AboutContinuity full>
            <AboutSection
              title={section.title || 'Bio'}
              className="about-intro-grid"
              alignBaseline={false}
              aside={(
                <AboutSharedElement name="portrait">
                  <div className="w-full tablet:sticky tablet:top-5 tablet:max-w-[360px]">
                    <SprayPaintPortrait image={portraitImage} darkImage={darkImage} eager />
                  </div>
                </AboutSharedElement>
              )}
            >
              <AboutSharedElement name="bio">
                <div>
                  <div className="flex flex-col gap-6">
                    <h1 className="heading-2 about-bio-heading text-balance">{section.title}</h1>
                    <AboutBio data={section.bio} />
                  </div>
                </div>
              </AboutSharedElement>
            </AboutSection>
          </AboutContinuity>
        )
      }
      case 'aboutTalksSection': {
        const talks = (section.talks || []) as any[]
        if (talks.length === 0) return null
        return (
          <AboutSection id="talks" title={section.title || 'Talks'} alignBaseline={false}>
            {renderMediaList(talks)}
          </AboutSection>
        )
      }
      case 'aboutInterviewsSection': {
        const interviews = (section.interviews || []) as any[]
        if (interviews.length === 0) return null
        return (
          <AboutSection title={section.title || 'Interviews'} alignBaseline={false}>
            {renderMediaList(interviews)}
          </AboutSection>
        )
      }
      case 'aboutPatentsSection': {
        const patents = (section.patents || []) as any[]
        if (patents.length === 0) return null
        return (
          <AboutSection title={section.title || 'Patents'}>
            <div className="flex flex-col gap-8">
              {patents.map((patent: any, i: number) => patent.url ? (
                <a key={i} href={patent.url} target="_blank" rel="noopener noreferrer" className="group hover:opacity-60 transition-colors">
                  <h3 className="heading-4 inline">{patent.title}<HoverArrow /></h3>
                </a>
              ) : (
                <div key={i} className="flex items-center gap-6">
                  <div className="flex-1">
                    <h3 className="heading-4">{patent.title}</h3>
                  </div>
                </div>
              ))}
            </div>
          </AboutSection>
        )
      }
      case 'aboutPlaygroundSection':
        return renderPlayground(section)
      default:
        return null
    }
  }

  return (
    <>
      <JsonLd data={structuredData} />
      <section className="pb-20 tablet:pb-40">
        <Container className="about-page-container">
          <div className="hidden pb-20 tablet:block">
            <div className="h-[138px]">
              <FitText className="font-heading" maxSize={120}>About</FitText>
            </div>
          </div>
          <div className="flex flex-col gap-20 desktop:gap-40">
            {aboutSections.map((section: any, i: number) => (
              <div key={section.id || `${section.blockType}-${i}`}>
                {renderSection(section)}
              </div>
            ))}
          </div>
        </Container>
      </section>
    </>
  )
}
