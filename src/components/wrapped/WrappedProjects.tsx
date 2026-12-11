'use client'

import Link from 'next/link'
import { earlierPlaygroundCount, playgroundProjects, wrappedSource } from '@/data/wrapped2026'
import { CountUp, Scene, bigNumberClassName, useReveal, wrappedStyles as styles } from './WrappedShared'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** Thirty dots: the ten years before 2026 as rings, 2026 in the accent. */
function PlaygroundStrip({ start }: { start: boolean }) {
  const total = earlierPlaygroundCount + playgroundProjects.length
  const gap = 14
  const width = total * gap

  return (
    <figure className="mt-10 max-w-[560px] tablet:mt-14">
      <svg
        viewBox={`0 0 ${width} 20`}
        className={`block h-auto w-full overflow-visible ${start ? '' : styles.waiting}`}
        role="img"
        aria-label={`${total} projects on the playground: ${earlierPlaygroundCount} from 2016 to 2025 and ${playgroundProjects.length} from 2026.`}
      >
        {Array.from({ length: total }, (_, index) => {
          const earlier = index < earlierPlaygroundCount
          return (
            <circle
              key={index}
              cx={index * gap + gap / 2}
              cy={10}
              r={4.5}
              strokeWidth={1.2}
              className={`${styles.dot} ${earlier ? 'fill-none stroke-current text-text-subtle' : 'fill-current text-accent'}`}
              style={{ '--i': index * 12 } as React.CSSProperties}
            />
          )
        })}
      </svg>
      <figcaption className="mt-3 flex text-caption text-text-muted">
        <span style={{ width: `${(earlierPlaygroundCount / total) * 100}%` }}>2016–2025</span>
        <span>2026</span>
      </figcaption>
    </figure>
  )
}

function ProjectLink({ project, order }: { project: (typeof playgroundProjects)[number]; order: number }) {
  return (
    <li className={styles.item} style={{ '--i': order } as React.CSSProperties}>
      <Link
        href={`/playground/${project.slug}`}
        title={project.tagline}
        className="group inline-flex items-baseline gap-2 text-text-strong focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-content"
      >
        <span aria-hidden="true" className="inline-block size-1.5 shrink-0 -translate-y-[0.2em] rounded-full bg-accent" />
        <span className="underline-offset-4 group-hover:underline">{project.name}</span>
        <span className="sr-only">: {project.tagline}</span>
      </Link>
    </li>
  )
}

export function WrappedProjects() {
  const [ref, inView] = useReveal<HTMLDivElement>(0.3)
  const byMonth = MONTHS.map((_, index) => playgroundProjects
    .map((project, order) => ({ project, order }))
    .filter(({ project }) => project.month === index + 1))

  return (
    <Scene label="Side projects" source={wrappedSource.playground}>
      <div ref={ref}>
        <h2 className={inView ? '' : styles.waiting}>
          <span className={styles.item}>
            <CountUp value={playgroundProjects.length} start={inView} className={bigNumberClassName} />
          </span>
          <span className="mt-6 block max-w-3xl text-body-xl text-balance text-text-body tablet:mt-8">
            new projects on my playground, more than in the ten years before it combined.
          </span>
        </h2>

        <PlaygroundStrip start={inView} />

        <ol
          aria-label="2026 playground projects by the month I started them"
          className={`mt-16 grid gap-y-5 tablet:mt-24 tablet:grid-cols-6 tablet:gap-x-6 tablet:gap-y-12 ${inView ? '' : styles.waiting}`}
        >
          {byMonth.map((projects, index) => (
            <li key={MONTHS[index]} className="grid grid-cols-[52px_1fr] gap-x-4 border-t border-border pt-3 tablet:block tablet:pt-4">
              <span className="font-mono text-caption uppercase tracking-[-0.03em] text-text-muted">{MONTHS[index]}</span>
              {projects.length > 0 ? (
                <ul className="flex flex-wrap gap-x-5 gap-y-2 text-[17px] leading-snug tablet:mt-4 tablet:flex-col tablet:gap-y-3 tablet:text-[16px] desktop:text-[18px]">
                  {projects.map(({ project, order }) => (
                    <ProjectLink key={project.slug} project={project} order={order} />
                  ))}
                </ul>
              ) : (
                <span aria-label="No new projects" className="text-[17px] text-text-subtle tablet:mt-4 tablet:block">—</span>
              )}
            </li>
          ))}
        </ol>
      </div>
    </Scene>
  )
}
