
import { cookies } from 'next/headers'
import { ArrowDown } from 'lucide-react'

import { ContactForm } from '@/components/ContactForm'
import { EngagementAccessForm } from '@/components/EngagementAccessForm'
import { EngagementDetailHeader } from '@/components/EngagementDetailHeader'
import { HScrollContainer } from '@/components/HScrollContainer'
import { ProjectCard } from '@/components/ProjectCard'
import { cn } from '@/lib/cn'
import { ENGAGEMENT_ACCESS_COOKIE, hasEngagementAccess } from '@/lib/engagementAccess'
import { getWorkingTogether } from '@/lib/workingTogether'
import type { ResponsiveImageMedia } from '@/lib/responsiveImage'
import type { Site } from '@/lib/sites'

type EngagementExample = {
  featuredImage?: ResponsiveImageMedia
  slug: string
  subtitle?: string
  title: string
}

function EngagementExamples({ examples }: { examples: EngagementExample[] }) {
  if (!examples.length) return null

  return (
    <section aria-label="Example projects">
      <div className="tablet:grid tablet:grid-cols-12 tablet:gap-14 desktop:block">
        <h3 className="text-body font-semibold text-text-muted tablet:col-span-10 tablet:col-start-3">
          Examples
        </h3>
      </div>
      <HScrollContainer className="-mx-5 mt-5 tablet:-mx-10 desktop:hidden [&>div]:overflow-y-hidden" maskOnMobile={false}>
        <div className="pl-5 tablet:grid tablet:min-w-full tablet:grid-cols-12 tablet:gap-14 tablet:px-10">
          <div className="flex w-max items-stretch gap-4 pr-5 tablet:col-span-10 tablet:col-start-3 tablet:gap-5 tablet:pr-10">
            {examples.map((example) => (
              <div key={example.slug} className="w-[280px] shrink-0 tablet:w-[320px]">
                <ProjectCard {...example} emphasizeHover />
              </div>
            ))}
          </div>
        </div>
      </HScrollContainer>
      <div className="mt-5 hidden gap-4 desktop:grid desktop:grid-cols-3">
        {examples.map((example) => (
          <ProjectCard key={example.slug} {...example} emphasizeHover />
        ))}
      </div>
    </section>
  )
}

/** Where a price would be, before the visitor has entered an email. */
function PriceOnRequest({ large = false, linked = false }: { large?: boolean; linked?: boolean }) {
  const className = cn(large ? 'text-body-large' : 'text-body', 'text-text-muted')
  if (!linked) return <span className={className}>Pricing by email</span>
  return (
    <a href="#pricing" className={cn(className, 'underline-offset-4 hover:text-text-strong hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-text-strong')}>
      See pricing
    </a>
  )
}

/**
 * gabrielvaldivia.com asks for an email before showing anything; valdivia.works
 * shows the engagements and asks for one only to reveal prices.
 */
export async function WorkingTogetherPage({ site }: { site: Site }) {
  const cookieStore = await cookies()
  const hasAccess = hasEngagementAccess(cookieStore.get(ENGAGEMENT_ACCESS_COOKIE)?.value)
  if (site.key === 'personal' && !hasAccess) {
    return (
      <section aria-label="Working together access" className="engagement-access-gate flex flex-1 items-center justify-center bg-background px-5 py-10 text-text-strong">
        <EngagementAccessForm />
      </section>
    )
  }

  const showPrices = hasAccess
  const content = await getWorkingTogether({ showPrices })
  const { engagements } = content

  return (
    <div className="engagement-models-page bg-background text-text-strong">
      <section
        id="engagements"
        className="flex min-h-[calc(100vh-94px)] flex-col scroll-mt-6 px-5 pb-5 pt-20 tablet:min-h-[calc(100vh-114px)] tablet:px-10 tablet:pb-10 tablet:pt-28"
      >
        <div className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-12 tablet:gap-14">
          <div className="flex flex-col gap-6 tablet:gap-8">
            <h1 className="text-balance">
              {content.title}
            </h1>
            <p className="max-w-xl text-pretty text-body-large">
              {content.introduction}
            </p>
          </div>
          <div className="mt-auto">
            <div className="grid gap-6 tablet:grid-cols-2 tablet:gap-8 desktop:gap-10">
              {engagements.map((engagement) => (
                <a
                  key={engagement.slug}
                  href={`#${engagement.slug}`}
                  aria-labelledby={`${engagement.slug}-summary`}
                  className="group flex flex-col gap-6 rounded-[20px] bg-background-alt p-6 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-text-strong tablet:p-8"
                >
                  <div className="flex items-center justify-between gap-4 text-caption text-text-muted">
                    <span className="tabular-nums">{engagement.number}</span>
                    <span className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-border-strong px-3 py-1.5 tabular-nums">
                      <span aria-hidden="true" className="size-2 rounded-full bg-green-500" />
                      {engagement.availability}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col gap-3 pb-15 tablet:pb-18">
                    <h2 id={`${engagement.slug}-summary`} className="text-balance text-h4 desktop:text-h3">
                      {engagement.name}
                    </h2>
                    <p className="min-h-[3lh] text-balance text-body text-text-muted">{engagement.summary}</p>
                  </div>
                  <div className="flex flex-wrap items-end justify-between gap-4 border-t border-border pt-6">
                    {engagement.price ? (
                      <p className="flex items-baseline gap-1 tabular-nums">
                        <span className="text-h4">{engagement.price}</span>
                        <span className="text-body text-text-muted">{engagement.cadence}</span>
                      </p>
                    ) : (
                      <PriceOnRequest />
                    )}
                    <span className="inline-flex items-center gap-2 text-body group-hover:underline group-focus-visible:underline">
                      View details <ArrowDown className="size-4" aria-hidden="true" />
                    </span>
                  </div>
                </a>
              ))}
            </div>
            {!showPrices && (
              <div id="pricing" className="mt-10 scroll-mt-10 tablet:mt-12">
                <EngagementAccessForm label="Enter your email to see pricing" submitLabel="See pricing" pendingLabel="Opening pricing" />
              </div>
            )}
          </div>
        </div>
      </section>

      <section aria-label="Engagement details" className="[overflow-anchor:none]">
        {engagements.map((engagement) => (
          <article
            id={engagement.slug}
            key={engagement.slug}
            className="scroll-mt-6 border-t border-border-strong"
          >
            <EngagementDetailHeader
              name={engagement.name}
              number={engagement.number}
            />

            <div className="px-5 pb-20 pt-8 tablet:px-10 tablet:pb-28 tablet:pt-12">
              <div className="mx-auto grid max-w-[1600px] gap-14 tablet:grid-cols-12 desktop:gap-x-6 desktop:gap-y-16">
                <p className="text-body-large tablet:col-span-8 tablet:col-start-3 desktop:col-span-4 desktop:col-start-3">
                  {engagement.description}
                </p>

                <div className="order-2 tablet:col-span-8 tablet:col-start-3 desktop:order-none desktop:col-span-5 desktop:col-start-8">
                  <h3 className="text-body font-semibold text-text-muted">How it works</h3>
                  <ol className="mt-5">
                    {engagement.steps.map((step, index) => (
                      <li
                        key={step}
                        className="grid grid-cols-[2rem_1fr] gap-4 text-body"
                      >
                        <span className="py-5 tabular-nums text-text-muted">{index + 1}</span>
                        <span
                          className={cn(
                            'py-5 text-pretty',
                            index > 0 && 'border-t border-border-strong',
                          )}
                        >
                          {step}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="order-3 min-w-0 tablet:col-span-12 tablet:col-start-1 desktop:col-span-10 desktop:col-start-3">
                  <EngagementExamples examples={engagement.examples} />
                </div>

                <div className="order-4 flex flex-col gap-5 tablet:col-span-8 tablet:col-start-3 desktop:col-span-10 desktop:col-start-3">
                  <div className="flex flex-wrap items-center gap-4">
                    {engagement.price ? (
                      <p className="flex items-baseline gap-1 tabular-nums">
                        <span className="text-h4 desktop:text-h3">{engagement.price}</span>
                        <span className="text-body-large text-text-muted">{engagement.cadence}</span>
                      </p>
                    ) : (
                      <PriceOnRequest large linked />
                    )}
                    <span className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-border-strong px-4 py-2 text-[13px] text-text-strong tablet:text-[14px]">
                      <span aria-hidden="true" className="size-2 rounded-full bg-green-500" />
                      <span className="tabular-nums">{engagement.availability}</span>
                    </span>
                  </div>
                  <p className="max-w-md text-pretty text-body text-text-muted">
                    {engagement.terms}
                  </p>
                </div>
              </div>
            </div>
          </article>
        ))}
      </section>

      <section
        id="contact"
        className="scroll-mt-10 border-t border-border-strong px-5 py-20 tablet:px-10 tablet:py-28"
      >
        <div className="mx-auto flex max-w-[1600px] flex-col items-center gap-10 tablet:gap-12 desktop:gap-16">
          <h2 className="contact-prompt max-w-4xl text-center font-normal text-balance">
            {content.contactHeading}
          </h2>
          <div className="w-full max-w-[720px] rounded-[20px] bg-background-alt p-6 tablet:rounded-[30px] tablet:p-8 desktop:rounded-[40px] desktop:p-10">
            <ContactForm email="gabe@valdivia.works" />
          </div>
        </div>
      </section>
    </div>
  )
}
