
import { HomeInfoSection } from '@/components/HomeInfoSection'
import { ProjectCard } from '@/components/ProjectCard'
import { Testimonial } from '@/components/Testimonial'
import { RichText } from '@/components/RichText'
import { ServicePill } from '@/components/ServicePill'
import { HScrollContainer } from '@/components/HScrollContainer'
import { normalizeSocialLink } from '@/lib/socialLinks'
import { listClientLogos } from '@/lib/clientLogos'
import { slimResponsiveImage } from '@/lib/responsiveImage'
import { HomeContact } from '@/components/HomeContact'
import { HomeHeroHeading } from '@/components/HomeHeroHeading'
import { HomeHeroProjects } from '@/components/HomeHeroProjects'
import { normalizeHeroPills } from '@/lib/heroProjectPills'
import { resolveHeroTestimonial } from '@/lib/heroTestimonial'
import { LikedWorkMarqueeRows } from '@/components/LikedWorkMarqueeRows'
import { buildLikedWorkMarqueeItems, getInitialLikedWorkRows, splitLikedWorkRows } from '@/lib/likedWorkMarquee'
import { ApproachTimelineItem } from '@/components/ApproachTimelineItem'
import { SITE_TAGLINE } from '@/lib/siteMetadata'
import { JsonLd } from '@/components/JsonLd'
import { absoluteSiteUrl, buildSiteStructuredData, personReference, websiteReference } from '@/lib/structuredData'
import { getStudioHomePage } from '@/lib/studioContent'
import { STUDIO_SITE } from '@/lib/sites'
import { getPayload } from '@/lib/payload'
import { getModuleLikeFeed } from '@/lib/moduleLikeActivity'
import { cn } from '@/lib/cn'
import Link from 'next/link'

const HOME_HERO_TAGLINE = SITE_TAGLINE

function HomeContainer({
  children,
  className = '',
  id,
}: {
  children: React.ReactNode
  className?: string
  id?: string
}) {
  return <div id={id} className={`home-page-content home-page-gutters mx-auto w-full ${className}`}>{children}</div>
}

function splitApproachItem(item: any, index: number) {
  const data = item.text
  const rootChildren = data?.root?.children
  const paragraphIndex = Array.isArray(rootChildren)
    ? rootChildren.findIndex((node: any) => node?.type === 'paragraph' && Array.isArray(node.children))
    : -1
  const paragraph = paragraphIndex >= 0 ? rootChildren[paragraphIndex] : null
  const paragraphChildren = paragraph?.children
  const lead = Array.isArray(paragraphChildren) ? paragraphChildren[0] : null
  const leadIsBoldText = lead?.type === 'text'
    && typeof lead.text === 'string'
    && (Number(lead.format) & 1) === 1
  const extractedTitle = leadIsBoldText ? lead.text.trim() : ''
  const title = typeof item.title === 'string' && item.title.trim()
    ? item.title.trim()
    : extractedTitle || `Step ${index + 1}`

  if (!leadIsBoldText) return { title, description: data }

  const remainingChildren = paragraphChildren.slice(1)
  if (remainingChildren[0]?.type === 'text' && typeof remainingChildren[0].text === 'string') {
    remainingChildren[0] = {
      ...remainingChildren[0],
      text: remainingChildren[0].text.trimStart(),
    }
  }

  return {
    title,
    description: {
      ...data,
      root: {
        ...data.root,
        children: rootChildren.map((node: any, nodeIndex: number) => (
          nodeIndex === paragraphIndex
            ? { ...node, children: remainingChildren }
            : node
        )),
      },
    },
  }
}

function buildHeroProjects(projects: any[], testimonials: any[]) {
  const normalizeCompany = (company: any) => (
    typeof company?.name === 'string' ? company.name.toLowerCase().replace(/[^a-z0-9]/g, '') : ''
  )

  return projects.map((project, index) => {
    const projectId = String(project.id || project.slug || index)
    const teamTestimonial = Array.isArray(project.team)
      ? project.team.find((person: any) => typeof person === 'object' && person?.testimonial)
      : undefined
    const clientName = normalizeCompany(project.client)
    const testimonial = teamTestimonial || (clientName
      ? testimonials.find((person: any) => normalizeCompany(person.company) === clientName)
      : undefined)

    return {
      id: projectId,
      title: project.title,
      slug: project.slug,
      subtitle: project.subtitle || undefined,
      pills: normalizeHeroPills(project.heroPills),
      gradientColor: typeof project.heroGradientColor === 'string' ? project.heroGradientColor : undefined,
      featuredImage: typeof project.featuredImage === 'object'
        ? slimResponsiveImage(project.featuredImage)
        : undefined,
      testimonial: resolveHeroTestimonial({
        projectId,
        projectTitle: project.title,
        quoteOverride: project.heroTestimonialQuote,
        nameOverride: project.heroTestimonialName,
        source: testimonial,
      }),
    }
  })
}

function resolveHeroProjects(slides: any[], projects: any[]) {
  const projectsById = new Map(projects.map((project) => [String(project.id), project]))

  return slides.flatMap((slide) => {
    const project = typeof slide.project === 'object' && slide.project !== null
      ? slide.project
      : projectsById.get(String(slide.project))
    if (!project?.slug) return []

    const image = typeof slide.image === 'object' && slide.image?.url
      ? slide.image
      : project.featuredImage

    return [{
      ...project,
      title: typeof slide.title === 'string' && slide.title.trim()
        ? slide.title.trim()
        : project.title,
      subtitle: typeof slide.description === 'string' && slide.description.trim()
        ? slide.description.trim()
        : project.subtitle,
      featuredImage: image,
      heroGradientColor: typeof slide.gradientColor === 'string' && slide.gradientColor.trim()
        ? slide.gradientColor.trim()
        : undefined,
      heroTestimonialQuote: slide.testimonialQuote,
      heroTestimonialName: slide.testimonialName,
      heroPills: slide.pills,
    }]
  })
}

function SectionWithTitle({
  title,
  children,
}: {
  title?: string
  children: React.ReactNode
}) {
  return (
    <div className="home-section-layout">
      <div className="flex items-start justify-between gap-5">
        {title && <h3 className="text-balance">{title}</h3>}
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  )
}

function HomeHeroTagline({ heading = HOME_HERO_TAGLINE }: { heading?: string | null }) {
  const lines = (heading?.trim() || HOME_HERO_TAGLINE).split(/\r?\n/)

  return (
    <div className="hero-intro-snap-point home-hero-tagline home-page-gutters home-grid tablet:pt-20 desktop:pt-24">
      <HomeHeroHeading lines={lines} className="tablet:col-span-6" />
    </div>
  )
}

/** valdivia.works's Home, from the Valdivia Works Home global. gabrielvaldivia.com's is PersonalHomePage. */
export async function StudioHomePage() {
  const site = STUDIO_SITE
  const payload = await getPayload()
  const [pageResult, services, projectsResult, likedWorkResult] = await Promise.all([
    getStudioHomePage(),
    payload.find({ collection: 'services', sort: 'order', limit: 20, where: { featured: { equals: true } }, select: { title: true } }),
    // Hero slides only need card fields, plus team and client to match testimonials.
    payload.find({ collection: 'projects', sort: 'order', limit: 100, depth: 2, where: { hide: { not_equals: true } },
      select: { title: true, slug: true, subtitle: true, featuredImage: true, team: true, client: true } }),
    getModuleLikeFeed(null).catch((error) => {
      console.error('Liked work unavailable.', error)
      return []
    }),
  ])
  const page = pageResult.docs[0] || null
  const sections = (page?.sections || []) as any[]
  // Info holds Approach. Without Info, Approach is a section of its own.
  const hasInfo = sections.some((section: any) => section.blockType === 'aboutSection')
  const approachBlock = sections.find((section: any) => section.blockType === 'numberedGrid')
  const approach = {
    title: approachBlock?.title || 'Approach',
    items: (approachBlock?.items || []).map((item: any, index: number) => {
      const { title, description } = splitApproachItem(item, index)
      return { id: String(item.id || index), title, description: <RichText data={description} /> }
    }),
  }
  const clientLogos = hasInfo
    ? await payload.find({ collection: 'clients', where: { logo: { exists: true } }, depth: 1, limit: 100, select: { name: true, logo: true } })
        .then(({ docs }) => listClientLogos(docs))
        .catch((error) => {
          console.error('Client logos unavailable.', error)
          return []
        })
    : []
  const heroHeading = sections.find((section: any) => section.blockType === 'hero')?.heading
  // Describe the page with the headline visitors actually see.
  const structuredData = buildSiteStructuredData([{
    '@type': 'WebPage',
    '@id': absoluteSiteUrl('/#webpage', site.origin),
    url: absoluteSiteUrl('/', site.origin),
    name: site.name,
    description: (typeof heroHeading === 'string' && heroHeading.trim()
      ? heroHeading
      : HOME_HERO_TAGLINE).replace(/\s+/g, ' ').trim(),
    inLanguage: 'en-US',
    isPartOf: websiteReference(site.origin),
    mainEntity: personReference(site.origin),
  }], site.origin, site.name)
  const homepageTestimonials = sections.find((section: any) => (
    section.blockType === 'hScroll' && section.source === 'featuredTestimonials'
  ))?.testimonials || []
  const likedWorkItems = buildLikedWorkMarqueeItems(likedWorkResult as any[])
  const allLikedWorkRows = splitLikedWorkRows(likedWorkItems)
  // The rest of the cards load from /api/liked-work after the page appears.
  const likedWorkRows = getInitialLikedWorkRows(allLikedWorkRows)
  const hasMoreLikedWork = likedWorkRows.some((row, index) => row.length < allLikedWorkRows[index].length)
  if (!sections.length) {
    return (
      <>
        <JsonLd data={structuredData} />
        <section id="hero" className="scroll-mt-0">
          <HomeHeroTagline />
        </section>
        <div className="h-20 tablet:h-28 desktop:h-40" />
      </>
    )
  }

  function renderSection(block: any, i: number, options?: { heroStrip?: boolean }) {
    switch (block.blockType) {
      case 'hero': {
        const heroProjects = resolveHeroProjects(block.slides || [], projectsResult.docs as any[])
        return (
          <div key={block.id || i} id="hero" className="scroll-mt-0">
            <HomeHeroTagline heading={block.heading} />
            {heroProjects.length ? (
              <div className="mt-10 min-w-0 tablet:mt-20 desktop:mt-24">
                <HomeHeroProjects
                  projects={buildHeroProjects(heroProjects, homepageTestimonials)}
                />
              </div>
            ) : null}
          </div>
        )
      }

      case 'aboutSection':
        return <HomeInfoSection key={block.id || i} section={block} approach={approach} clients={clientLogos} />

      case 'hScroll': {
        const items = block.source === 'featuredProjects' ? (block.projects || []) : (block.testimonials || [])
        if (!items.length) return null
        const fw = block.fullWidth
        const heroStrip = options?.heroStrip === true

        if (heroStrip) {
          return (
            <HomeHeroProjects
              key={block.id || i}
              projects={buildHeroProjects(items, homepageTestimonials)}
            />
          )
        }

        const horizontalContent = fw ? (
            <HScrollContainer maskOnMobile={false}>
              <div className="flex w-max items-stretch gap-5 pr-5 tablet:pr-10 desktop:gap-6">
                {items.map((item: any, idx: number) => (
                  <div key={item.id} className="w-[320px] shrink-0 tablet:w-[440px] desktop:w-[420px]">
                    {block.source === 'featuredProjects' ? (
                      <ProjectCard
                        title={item.title}
                        slug={item.slug}
                        subtitle={item.subtitle}
                        featuredImage={item.featuredImage}
                        priority={idx === 0}
                        sizes="(min-width: 768px) 440px, 320px"
                      />
                    ) : (
                      <Testimonial
                        quote={item.testimonial}
                        name={item.name}
                        company={typeof item.company === 'object' ? item.company?.name : item.company}
                        companyLogo={typeof item.company === 'object' ? item.company?.logo : null}
                        photo={item.photo}
                        linkedIn={item.linkedIn}
                      />
                    )}
                  </div>
                ))}
                {block.source === 'featuredProjects' && (
                  <div className="w-[320px] shrink-0 tablet:w-[440px] desktop:w-[420px]">
                    <ProjectCard title="Index" slug="" subtitle="View all projects" href="/work" icon={
                      <svg width="100%" height="100%" viewBox="0 0 200 200" fill="none"><path d="M21 31C15.477 31 11 35.477 11 41V159C11 164.523 15.477 169 21 169H179C184.523 169 189 164.523 189 159V61.361C189 55.838 184.523 51.361 179 51.361H84.081C83.022 51.361 82.006 50.94 81.256 50.192L64.947 33.921C63.072 32.05 60.532 31 57.884 31H21Z" stroke="currentColor" strokeWidth="2"/></svg>
                    } />
                  </div>
                )}
              </div>
            </HScrollContainer>
          ) : (
            <HScrollContainer snap maskOnMobile={false} dots>
              <div className="flex w-max items-stretch gap-8 pr-5 tablet:gap-10 tablet:pr-10">
                {items.map((item: any) => (
                  <div
                    key={item.id}
                    className="shrink-0 w-[calc(100vw-40px)] tablet:w-[480px] snap-center"
                  >
                    {block.source === 'featuredProjects' ? (
                      <ProjectCard
                        title={item.title}
                        slug={item.slug}
                        subtitle={item.subtitle}
                        featuredImage={item.featuredImage}
                      />
                    ) : (
                      <Testimonial
                        quote={item.testimonial}
                        name={item.name}
                        company={typeof item.company === 'object' ? item.company?.name : item.company}
                        companyLogo={typeof item.company === 'object' ? item.company?.logo : null}
                        photo={item.photo}
                        linkedIn={item.linkedIn}
                      />
                    )}
                  </div>
                ))}
                {block.source === 'featuredProjects' && (
                  <div className="shrink-0 w-[calc(100vw-40px)] tablet:w-[480px] snap-start">
                    <ProjectCard title="Index" slug="" subtitle="View all projects" href="/work" icon={
                      <svg width="100%" height="100%" viewBox="0 0 200 200" fill="none"><path d="M21 31C15.477 31 11 35.477 11 41V159C11 164.523 15.477 169 21 169H179C184.523 169 189 164.523 189 159V61.361C189 55.838 184.523 51.361 179 51.361H84.081C83.022 51.361 82.006 50.94 81.256 50.192L64.947 33.921C63.072 32.05 60.532 31 57.884 31H21Z" stroke="currentColor" strokeWidth="2"/></svg>
                    } />
                  </div>
                )}
              </div>
            </HScrollContainer>
          )

        return (
          <section key={block.id || i}>
            <HomeContainer>
              <SectionWithTitle title={block.title}>
                {horizontalContent}
              </SectionWithTitle>
            </HomeContainer>
          </section>
        )
      }

      case 'pillGrid':
        if (!services.docs.length) return null
        return (
          <HomeContainer key={block.id || i}>
            <SectionWithTitle title={block.title || 'Capabilities'}>
              <div className="flex flex-wrap gap-3">
                {services.docs.map((service: any) => (
                  <ServicePill key={service.id} title={service.title} />
                ))}
              </div>
            </SectionWithTitle>
          </HomeContainer>
        )

      case 'numberedGrid': {
        const items = (block.items || []) as any[]
        if (!items.length) return null
        return (
          <HomeContainer key={block.id || i}>
            <h2>{block.title || 'Approach'}</h2>
            <ol className="mt-12 flex list-none flex-col gap-16 p-0 tablet:mt-16 tablet:gap-20 desktop:mt-20 desktop:gap-24">
              {items.map((item: any, j: number) => {
                const { title, description } = splitApproachItem(item, j)

                return (
                  <ApproachTimelineItem
                    key={item.id || j}
                    index={j}
                    title={title}
                  >
                    <div className="home-approach-copy ml-10 text-body-large text-pretty tablet:ml-0">
                      <RichText data={description} />
                    </div>
                  </ApproachTimelineItem>
                )
              })}
            </ol>
          </HomeContainer>
        )
      }

      case 'marqueeSection': {
        if (!likedWorkItems.length) return null

        return (
          <section key={block.id || i} aria-label={block.title || 'Work'} className="home-work-marquee">
            <LikedWorkMarqueeRows rows={likedWorkRows} fullRowsUrl={hasMoreLikedWork ? '/api/liked-work' : undefined} />
          </section>
        )
      }

      case 'callout':
        return (
          <section key={block.id || i} id="contact" className="h-full scroll-mt-10">
            <HomeContainer>
              <SectionWithTitle title={block.heading}>
                <div className="bg-background-alt rounded-[20px] tablet:rounded-[30px] desktop:rounded-[40px] p-6 tablet:p-8 desktop:p-10 h-full">
                  {block.text && (
                    <div className="text-text-body text-body text-pretty">
                      <RichText data={block.text} />
                    </div>
                  )}
                  {block.availability && (
                    <a href="mailto:gabe@valdivia.works" className="group inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-border mt-8 hover:border-muted transition-colors">
                      <span className="relative flex size-2"><span className="absolute inset-0 rounded-full bg-green-400 animate-ping opacity-75" /><span className="relative size-2 rounded-full bg-green-500" /></span>
                      <span className="text-sm text-text-body group-hover:text-text-strong transition-colors">{block.availability}</span>
                    </a>
                  )}
                </div>
              </SectionWithTitle>
            </HomeContainer>
          </section>
        )

      case 'socialLinks': {
        const links = ((block.links || []) as any[]).map(normalizeSocialLink)
        if (!links.length) return null
        const emailLink = links.find((link: any) => ['email', 'mail'].includes(link.platform?.toLowerCase()))
        const email = emailLink?.url?.replace(/^mailto:/i, '') || 'gabe@valdivia.works'
        return (
          <section key={block.id || i} id="contact" className="h-full scroll-mt-5 tablet:scroll-mt-32">
            <HomeContainer>
              <HomeContact title={block.title || "Building something new? Let's talk."} email={email} />
            </HomeContainer>
          </section>
        )
      }

      default:
        return null
    }
  }

  return (
    <>
      <JsonLd data={structuredData} />

      <div className="home-page-content mx-auto w-full">
        {(() => {
          const groups: { blocks: any[] }[] = []
          sections
            .filter((block: any) => (
              !(hasInfo && block.blockType === 'numberedGrid')
              && !(block.blockType === 'hScroll' && block.source === 'featuredTestimonials')
            ))
            .forEach((block: any) => {
              const cols = block.columns || '6'
              if (cols !== '6') {
                const lastGroup = groups[groups.length - 1]
                const lastBlock = lastGroup?.blocks[lastGroup.blocks.length - 1]
                const lastBlockCols = lastBlock ? (lastBlock.columns || '6') : '6'
                // Group consecutive non-full-width blocks together
                if (lastGroup && lastBlockCols !== '6') {
                  lastGroup.blocks.push(block)
                } else {
                  groups.push({ blocks: [block] })
                }
              } else {
                groups.push({ blocks: [block] })
              }
            })

          return groups.map((group, gi) => {
            const isGrid = group.blocks.length > 1 || (group.blocks[0]?.columns || '6') !== '6'
            const blockType = group.blocks[0]?.blockType
            const previousBlock = gi > 0
              ? groups[gi - 1].blocks[groups[gi - 1].blocks.length - 1]
              : null
            const prevBlockType = previousBlock?.blockType
            const nextGroup = groups[gi + 1]
            const nextBlock = nextGroup?.blocks[0]
            const isHeroShowcase = blockType === 'hero'
              && group.blocks.length === 1
              && !(group.blocks[0]?.slides || []).length
              && nextGroup?.blocks.length === 1
              && nextBlock?.blockType === 'hScroll'
              && nextBlock?.source === 'featuredProjects'
            const isPairedHeroStrip = blockType === 'hScroll'
              && group.blocks.length === 1
              && group.blocks[0]?.source === 'featuredProjects'
              && prevBlockType === 'hero'

            if (isPairedHeroStrip) return null

            if (isHeroShowcase) {
              return (
                <div key={gi} id="hero" className="scroll-mt-0">
                  <HomeHeroTagline heading={group.blocks[0]?.heading} />
                  <div className="mt-10 min-w-0 tablet:mt-20 desktop:mt-24">
                    {renderSection(nextBlock, gi * 100, { heroStrip: true })}
                  </div>
                </div>
              )
            }

            const isHeroFollowUp = blockType === 'hScroll' && prevBlockType === 'hero'
            return (
              <div
                key={gi}
                className={cn(
                  isHeroFollowUp && 'mt-10 tablet:mt-16 desktop:mt-20',
                  gi > 0 && !isHeroFollowUp && 'mt-20 tablet:mt-28 desktop:mt-40',
                )}
              >
                {isGrid ? (
                  <HomeContainer>
                    <div className="grid grid-cols-1 tablet:grid-cols-6 tablet:auto-rows-[200px] gap-5 tablet:gap-10" style={{ gridAutoFlow: 'dense' }}>
                      {group.blocks.map((block: any, bi: number) => {
                        const cols = block.columns || '6'
                        const rowsVal = block.rows && block.rows !== 'auto' ? parseInt(block.rows) : null
                        const spanMap: Record<string, string> = { '1': 'tablet:col-span-1', '2': 'tablet:col-span-2', '3': 'tablet:col-span-3', '4': 'tablet:col-span-4', '5': 'tablet:col-span-5', '6': 'tablet:col-span-6' }
                        const rowSpanMap: Record<string, string> = { '1': 'tablet:row-span-1', '2': 'tablet:row-span-2', '3': 'tablet:row-span-3', '4': 'tablet:row-span-4', '5': 'tablet:row-span-5', '6': 'tablet:row-span-6', '7': 'tablet:row-span-7', '8': 'tablet:row-span-8', '9': 'tablet:row-span-9', '10': 'tablet:row-span-10' }
                        const spanClass = spanMap[cols] || 'tablet:col-span-6'
                        const rowSpanClass = rowsVal ? (rowSpanMap[String(rowsVal)] || '') : ''
                        return (
                          <div key={block.id || `${gi}-${bi}`} className={`${spanClass} ${rowSpanClass}`}>
                            {renderSection(block, gi * 100 + bi)}
                          </div>
                        )
                      })}
                    </div>
                  </HomeContainer>
                ) : group.blocks[0].rows && group.blocks[0].rows !== 'auto' ? (
                  <div style={{ height: `${parseInt(group.blocks[0].rows) * 200 + (parseInt(group.blocks[0].rows) - 1) * 40}px` }}>
                    {renderSection(group.blocks[0], gi)}
                  </div>
                ) : (
                  renderSection(group.blocks[0], gi)
                )}
              </div>
            )
          })
        })()}

      </div>
      <div className="h-20 tablet:h-28 desktop:h-40" />
    </>
  )
}
