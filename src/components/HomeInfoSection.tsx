import type { ReactNode } from 'react'
import { getAboutPortraits } from '@/lib/aboutBio'
import { AboutBio } from '@/components/AboutBio'
import { ClientLogos } from '@/components/ClientLogos'
import { SprayPaintPortrait } from '@/components/SprayPaintPortrait'
import type { ClientLogo } from '@/lib/clientLogos'
import { cn } from '@/lib/cn'

/**
 * Home's Info section: a short bio, a few client logos at a time, then Approach.
 * The portrait stays in view beside them. Under the heading, the bio and the
 * Approach points are large, and the labels and descriptions smaller and muted.
 */
export function HomeInfoSection({ section, approach, clients }: {
  section: any
  approach: { title: string; items: { id: string; title: string; description: ReactNode }[] }
  clients: ClientLogo[]
}) {
  const { image, darkImage } = getAboutPortraits(section)

  return (
    <section id="info" aria-labelledby="home-info-heading" className="hero-followup-snap-point scroll-mt-8">
      <div className="home-page-content home-page-gutters mx-auto">
        <h2 id="home-info-heading">Info</h2>
        <div className="home-info-grid home-grid mt-12 items-start tablet:mt-16 desktop:mt-20">
          <div className="home-grid-sidebar tablet:sticky tablet:top-10">
            <div className="w-full tablet:max-w-[360px]">
              <SprayPaintPortrait image={image} darkImage={darkImage} />
            </div>
          </div>
          <div className="home-grid-main min-w-0">
            {section.text && <AboutBio data={section.text} />}
            <ClientLogos clients={clients} className="mt-16 tablet:mt-20" />
            {approach.items.length > 0 && (
              <div className="mt-16 tablet:mt-20">
                <h3 className="heading-4 text-body text-text-muted">{approach.title}</h3>
                <ol className="m-0 mt-6 list-none p-0">
                  {approach.items.map((item, index) => (
                    // The line between two points starts at the text, not the number.
                    <li key={item.id} className="grid grid-cols-[2rem_1fr] gap-x-4">
                      <span aria-hidden="true" className={cn('text-body-large text-text-body tabular-nums', index > 0 && 'border-t border-transparent pt-6 tablet:pt-8')}>{index + 1}</span>
                      <div className={cn('flex flex-col gap-2', index > 0 && 'border-t border-border-strong pt-6 tablet:pt-8', index < approach.items.length - 1 && 'pb-6 tablet:pb-8')}>
                        <h4 className="heading-4">{item.title}</h4>
                        <div className="text-pretty text-body [&_.rich-text]:text-text-muted!">{item.description}</div>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
