'use client'

import { useState } from 'react'
import { commitHours, nightStats, wrappedSource } from '@/data/wrapped2026'
import { CountUp, Scene, bigNumberClassName, useReveal, wrappedStyles as styles } from './WrappedShared'

const INNER = 96
const LENGTH = 100
const MAX = Math.max(...commitHours)

function hourLabel(hour: number) {
  const suffix = hour < 12 ? 'am' : 'pm'
  const display = hour % 12 === 0 ? 12 : hour % 12
  return `${display}${suffix}`
}

function hourRange(hour: number) {
  return `${hourLabel(hour)}–${hourLabel((hour + 1) % 24)}`
}

function point(hour: number, radius: number) {
  const angle = (hour / 24) * Math.PI * 2 - Math.PI / 2
  // Rounded so the server and the browser print identical coordinates.
  const round = (value: number) => Math.round(value * 100) / 100
  return { x: round(Math.cos(angle) * radius), y: round(Math.sin(angle) * radius) }
}

function arc(fromHour: number, toHour: number, radius: number) {
  const a = point(fromHour, radius)
  const b = point(toHour, radius)
  const large = toHour - fromHour > 12 ? 1 : 0
  return `M ${a.x} ${a.y} A ${radius} ${radius} 0 ${large} 1 ${b.x} ${b.y}`
}

function CommitClock({ start }: { start: boolean }) {
  const [active, setActive] = useState<number | null>(null)
  const shown = active ?? nightStats.peakHour
  const outer = INNER + LENGTH

  return (
    <figure className="mx-auto w-full max-w-[520px]">
      <svg
        viewBox="-230 -230 460 460"
        className={`block h-auto w-full overflow-visible ${start ? '' : styles.waiting}`}
        role="img"
        aria-label="Commits by hour of the day on a 24-hour clock. The busiest hour is 4 to 5pm, with a second peak from 11pm to midnight. Hours from midnight to 5am are highlighted."
        onMouseLeave={() => setActive(null)}
      >
        <circle r={INNER - 10} className="fill-none stroke-current text-text-subtle" strokeWidth={0.75} />
        {[0, 6, 12, 18].map((hour) => {
          const p = point(hour, INNER - 24)
          return (
            <text
              key={hour}
              x={p.x}
              y={p.y}
              textAnchor="middle"
              dominantBaseline="central"
              className="fill-current font-mono text-[9px] text-text-muted"
            >
              {hourLabel(hour)}
            </text>
          )
        })}

        <path d={arc(0, 5, outer + 16)} className="fill-none stroke-accent" strokeWidth={1.2} strokeLinecap="round" />
        {(() => {
          const p = point(2.5, outer + 32)
          return (
            <text x={p.x} y={p.y} textAnchor="start" dominantBaseline="central" className="fill-current text-[11px] text-text-chat">
              After midnight
            </text>
          )
        })()}

        {commitHours.map((count, hour) => {
          const mid = hour + 0.5
          const a = point(mid, INNER)
          const b = point(mid, INNER + (count / MAX) * LENGTH)
          const night = hour < 5
          const isActive = active === hour
          return (
            <line
              key={hour}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              pathLength={1}
              strokeWidth={8}
              strokeLinecap="round"
              className={`${styles.bar} ${night || isActive ? 'stroke-accent' : 'stroke-content'}`}
              style={{ '--i': hour } as React.CSSProperties}
            />
          )
        })}

        {commitHours.map((count, hour) => {
          const mid = hour + 0.5
          const a = point(mid, INNER - 4)
          const b = point(mid, outer + 6)
          return (
            <line
              key={`hit-${hour}`}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke="transparent"
              strokeWidth={16}
              onMouseEnter={() => setActive(hour)}
            >
              <title>{`${hourRange(hour)}: ${count} commits`}</title>
            </line>
          )
        })}

        <text y={-6} textAnchor="middle" className="fill-current text-[14px] text-text-strong">
          {hourRange(shown)}
        </text>
        <text y={12} textAnchor="middle" className="fill-current text-[10px] tabular-nums text-text-muted">
          {commitHours[shown]} commits
        </text>
      </svg>

      <table className="sr-only">
        <caption>Commits by hour of day, 2026</caption>
        <thead>
          <tr>
            <th scope="col">Hour</th>
            <th scope="col">Commits</th>
          </tr>
        </thead>
        <tbody>
          {commitHours.map((count, hour) => (
            <tr key={hour}>
              <th scope="row">{hourRange(hour)}</th>
              <td>{count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}

const facts = [
  { value: `${nightStats.lateShare}%`, text: 'of my commits landed between 10pm and 5am.' },
  { value: `${nightStats.earlyShare}%`, text: 'came before 8am. Night owl, not early bird.' },
  { value: '4–5pm', text: 'was my busiest hour, with a second peak from 11pm to midnight.' },
]

export function WrappedNights() {
  const [ref, inView] = useReveal<HTMLDivElement>(0.3)

  return (
    <Scene label="After midnight" source={wrappedSource.github}>
      <div ref={ref} className="grid items-center gap-16 desktop:grid-cols-2 desktop:gap-20">
        <div className={inView ? '' : styles.waiting}>
          <h2>
            <span className={styles.item}>
              <CountUp value={nightStats.nightsAfterMidnight} start={inView} className={bigNumberClassName} />
            </span>
            <span className="mt-6 block max-w-xl text-body-xl text-balance text-text-body tablet:mt-8">
              nights I committed code after midnight, nearly one in three.
            </span>
          </h2>
          <dl className="mt-12 grid gap-6 tablet:grid-cols-3 tablet:gap-8 desktop:mt-16">
            {facts.map((fact, index) => (
              <div key={fact.value} className={`border-t border-border pt-4 ${styles.item}`} style={{ '--i': index + 4 } as React.CSSProperties}>
                <dt className="text-h4 tabular-nums text-text-strong">{fact.value}</dt>
                <dd className="mt-2 text-caption text-pretty text-text-muted">{fact.text}</dd>
              </div>
            ))}
          </dl>
        </div>
        <CommitClock start={inView} />
      </div>
    </Scene>
  )
}
