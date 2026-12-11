'use client'

import { useEffect, useState } from 'react'
import { FitText } from '@/components/FitText'
import { commitDays, wrappedSource } from '@/data/wrapped2026'
import { Scene, useReveal, wrappedStyles as styles } from './WrappedShared'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const BUCKET_LABELS = ['No commits', '1–5 commits', '6–20 commits', '21–50 commits', 'More than 50 commits']
const CELL = 12

type Day = { date: Date; month: number; day: number; level: number | null; index: number }

function buildDays(): Day[] {
  const days: Day[] = []
  for (let index = 0; index < commitDays.length; index += 1) {
    const date = new Date(Date.UTC(2026, 0, 1 + index))
    const char = commitDays[index]
    days.push({
      date,
      month: date.getUTCMonth(),
      day: date.getUTCDate(),
      level: char === '-' ? null : Number(char),
      index,
    })
  }
  return days
}

const days = buildDays()
const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })

function dotRadius(level: number) {
  return 1.9 + level * 0.65
}

export function YearDots({ start }: { start: boolean }) {
  const [active, setActive] = useState<Day | null>(null)
  const width = 31 * CELL
  const height = 12 * CELL

  return (
    <figure className="w-full max-w-[1100px]">
      <div className="flex gap-2 tablet:gap-4">
        {/* Absolutely placed so the labels follow the dot rows instead of setting the height. */}
        <div aria-hidden="true" className="relative w-6 shrink-0 font-mono text-[9px] leading-none text-text-muted tablet:w-9 tablet:text-[12px] desktop:w-10 desktop:text-[13px]">
          <div className="absolute inset-0 grid grid-rows-12">
            {MONTHS.map((month) => (
              <span key={month} className="flex items-center">
                {month}
              </span>
            ))}
          </div>
        </div>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className={`block h-auto min-w-0 flex-1 overflow-visible ${start ? '' : styles.waiting}`}
          role="img"
          aria-label="Every day of 2026 as a dot, one row per month. Filled dots are days I committed code: 280 of the 344 days through December 10."
          onMouseLeave={() => setActive(null)}
        >
        {days.map((day) => {
          const cx = (day.day - 1) * CELL + CELL / 2
          const cy = day.month * CELL + CELL / 2
          const style = { '--i': day.index } as React.CSSProperties
          const label = `${dateFormat.format(day.date)}: ${day.level === null ? 'still to come' : BUCKET_LABELS[day.level]}`

          if (day.level === null) {
            return <circle key={day.index} cx={cx} cy={cy} r={1} className={`${styles.dot} fill-current text-text-subtle`} style={style} />
          }
          if (day.level === 0) {
            return (
              <circle
                key={day.index}
                cx={cx}
                cy={cy}
                r={2.6}
                className={`${styles.dot} fill-none stroke-current text-text-subtle`}
                strokeWidth={0.8}
                style={style}
                onMouseEnter={() => setActive(day)}
              >
                <title>{label}</title>
              </circle>
            )
          }
          return (
            <circle
              key={day.index}
              cx={cx}
              cy={cy}
              r={dotRadius(day.level)}
              className={`${styles.dot} fill-current ${active?.index === day.index ? 'text-accent' : 'text-text-strong'}`}
              style={style}
              onMouseEnter={() => setActive(day)}
            >
              <title>{label}</title>
            </circle>
          )
        })}
        </svg>
      </div>
      <figcaption className="mt-5 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 text-caption text-text-muted">
        <span aria-live="polite" className="min-h-[1.4em] tabular-nums text-text-body">
          {active ? `${dateFormat.format(active.date)} · ${BUCKET_LABELS[active.level ?? 0]}` : 'Each dot is a day. Filled dots are days I wrote code.'}
        </span>
        <span className="flex items-center gap-4" aria-hidden="true">
          <span className="flex items-center gap-1.5">
            <svg width="10" height="10" viewBox="0 0 10 10"><circle cx="5" cy="5" r="3.4" className="fill-none stroke-current text-text-subtle" strokeWidth="1" /></svg>
            None
          </span>
          {[1, 2, 3, 4].map((level) => (
            <svg key={level} width="12" height="12" viewBox="0 0 12 12">
              <circle cx="6" cy="6" r={dotRadius(level) * 1.15} className="fill-current text-text-strong" />
            </svg>
          ))}
          <span>More</span>
        </span>
      </figcaption>
    </figure>
  )
}

export function WrappedCover() {
  const [ref, inView] = useReveal<HTMLDivElement>(0.2)
  const [mounted, setMounted] = useState(false)

  // Hold the dots back for a beat so the year fills in after the page settles.
  useEffect(() => {
    const timer = window.setTimeout(() => setMounted(true), 250)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <Scene label="2026" source={wrappedSource.github} className="pt-32 tablet:pt-40">
      <h1 className="sr-only">2026, a year in review</h1>
      <p className="font-mono text-caption uppercase tracking-[-0.03em] text-text-muted">Gabriel Valdivia · Year in review</p>
      <div aria-hidden="true" className="-ml-[0.04em] mt-2">
        <FitText fitOnMobile className="font-heading">
          2026
        </FitText>
      </div>
      <p className="max-w-3xl pt-6 text-body-xl text-balance text-text-body tablet:pt-8">
        I worked with fewer clients and built more of my own software than ever.
      </p>
      <div ref={ref} className="mt-14 tablet:mt-20">
        <YearDots start={inView && mounted} />
      </div>
    </Scene>
  )
}
