import { ArrowDown } from 'lucide-react'

import { HomeContact } from '@/components/HomeContact'
import { HScrollContainer } from '@/components/HScrollContainer'
import { ProjectCard } from '@/components/ProjectCard'
import { cn } from '@/lib/cn'
import { getWorkingTogether, type WorkingTogetherContent } from '@/lib/workingTogether'

type Engagement = WorkingTogetherContent['engagements'][number]

function EngagementExamples({ examples, className }: { examples: Engagement['examples']; className?: string }) {
  if (!examples.length) return null

  const cards = (compact: boolean) => examples.map((example) => (
    <ProjectCard
      key={example.slug}
      title={example.title}
      slug={example.slug}
      subtitle={example.subtitle}
      featuredImage={example.featuredImage}
      emphasizeHover
      {...(compact && { variant: 'compact' as const, sizes: '(min-width: 1280px) 25vw, 33vw' })}
    />
  ))

  return (
    <div className={className}>
      <h3 className="text-body font-semibold text-text-muted">Examples</h3>
      {/* Phones scroll the cards to the window's edges; wider screens fit all three. */}
      <HScrollContainer className="-mx-(--home-gutter) mt-5 tablet:hidden [&>div]:overflow-y-hidden" maskOnMobile={false}>
        <div className="flex w-max items-stretch gap-4 px-(--home-gutter) [&_a,&_a>div]:h-full">
          {cards(false).map((card) => (
            <div key={card.key} className="w-[280px] shrink-0">{card}</div>
          ))}
        </div>
      </HScrollContainer>
      <div className="-mx-2 mt-5 hidden grid-cols-3 tablet:grid">{cards(true)}</div>
    </div>
  )
}

/**
 * The engagement models, edited in the Working together global. Only people with
 * the link find it: no page links to it. Prices and billing terms are not shown.
 */
export async function WorkingTogetherPage() {
  const content = await getWorkingTogether()

  return (
    <div className="home-page-content mx-auto w-full pt-20 tablet:pt-28">
      <div className="home-page-gutters">
        <div className="flex flex-col gap-6 tablet:gap-8">
          <h1 className="text-balance">{content.title}</h1>
          <p className="max-w-xl text-pretty text-body-large text-text-body">{content.introduction}</p>
        </div>

        <div className="mt-10 grid gap-5 tablet:mt-12 tablet:grid-cols-2 tablet:gap-(--home-grid-gap) desktop:mt-16">
          {content.engagements.map((engagement) => (
            <a
              key={engagement.slug}
              href={`#${engagement.slug}`}
              aria-labelledby={`${engagement.slug}-summary`}
              className="group flex flex-col gap-6 rounded-[20px] bg-background-alt p-6 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-content tablet:rounded-[30px] tablet:p-8 desktop:rounded-[40px] desktop:p-10"
            >
              <div className="flex items-center justify-between gap-4 text-caption text-text-muted">
                <span className="tabular-nums">{engagement.number}</span>
                <span className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-border-strong px-3 py-1.5 tabular-nums">
                  <span aria-hidden="true" className="size-2 rounded-full bg-green-500" />
                  {engagement.availability}
                </span>
              </div>
              <div className="flex flex-1 flex-col gap-3 pb-6 tablet:pb-10">
                <h2 id={`${engagement.slug}-summary`} className="heading-3 text-balance">{engagement.name}</h2>
                <p className="text-pretty text-body text-text-muted">{engagement.summary}</p>
              </div>
              <span className="inline-flex items-center gap-2 text-body group-hover:underline group-focus-visible:underline">
                View details <ArrowDown className="size-4" aria-hidden="true" />
              </span>
            </a>
          ))}
        </div>

        {content.engagements.map((engagement, index) => (
          <article
            key={engagement.slug}
            id={engagement.slug}
            aria-labelledby={`${engagement.slug}-title`}
            className={cn(
              'home-grid scroll-mt-5 pt-10 tablet:scroll-mt-10 tablet:pt-14',
              index === 0 ? 'mt-10 tablet:mt-14' : 'mt-16 border-t border-border-strong tablet:mt-20',
            )}
          >
            <div className="home-grid-sidebar min-[1024px]:row-span-2">
              <div className="relative pl-12 tablet:sticky tablet:top-28 tablet:pl-16">
                <span aria-hidden="true" className="text-subheading absolute left-0 top-0 font-heading text-text-subtle tabular-nums">
                  {engagement.number}
                </span>
                <h2 id={`${engagement.slug}-title`} className="heading-3 text-balance">{engagement.name}</h2>
              </div>
            </div>

            <div className="home-grid-main flex flex-col gap-12 tablet:gap-16">
              <p className="text-pretty text-body-large text-text-body">{engagement.description}</p>

              <div>
                <h3 className="text-body font-semibold text-text-muted">What you get</h3>
                <ol className="mt-2 list-none p-0">
                  {engagement.steps.map((step, stepIndex) => (
                    <li key={step} className="grid grid-cols-[2rem_1fr] gap-4 text-body">
                      <span aria-hidden="true" className="py-5 tabular-nums text-text-muted">{stepIndex + 1}</span>
                      <span className={cn('py-5 text-pretty', stepIndex > 0 && 'border-t border-border-strong')}>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            {/* Under 1024px the column is too narrow for three cards, so they take the full row. */}
            <EngagementExamples
              examples={engagement.examples}
              className="col-span-full min-w-0 pt-6 min-[1024px]:col-span-4 min-[1024px]:col-start-3"
            />
          </article>
        ))}

        <section id="contact" className="mt-20 scroll-mt-5 tablet:mt-28 tablet:scroll-mt-32 desktop:mt-40">
          <HomeContact title="Building something new? Let's talk." email="gabe@valdivia.works" />
        </section>
      </div>
      <div className="h-20 tablet:h-28 desktop:h-40" />
    </div>
  )
}
