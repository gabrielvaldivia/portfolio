'use client'

import { animate, useReducedMotion } from 'motion/react'
import { useEffect, useRef, type CSSProperties } from 'react'
import { commitDays, commitHours, commitMonths, essayBurstStart, essays, practice } from '@/data/wrapped2026'
import styles from './Wrapped.module.css'

/** Inline custom properties for the entrance choreography. */
export function cssVars(vars: Record<string, string | number>) {
  return vars as CSSProperties
}

export const formatNumber = (value: number) => value.toLocaleString('en-US')

const MONTH_INITIALS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D']
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

/** Counts up from zero each time its page opens; prints the final value without scripts. */
export function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    const node = ref.current
    if (!node || reduce) return
    node.textContent = formatNumber(0)
    const controls = animate(0, value, {
      duration: 1.3,
      delay: 0.15,
      ease: [0.2, 0.8, 0.2, 1],
      onUpdate: (latest) => {
        node.textContent = formatNumber(Math.round(latest))
      },
    })
    return () => controls.stop()
  }, [reduce, value])

  return <span ref={ref}>{formatNumber(value)}</span>
}

/* ── Cover: every day of the year ───────────────────────────── */

const days = Array.from(commitDays, (char, index) => {
  const date = new Date(Date.UTC(2026, 0, 1 + index))
  return { index, date, month: date.getUTCMonth(), day: date.getUTCDate(), level: char === '-' ? null : Number(char) }
})
const dayFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
const LEVEL_LABELS = ['no commits', '1–5 commits', '6–20 commits', '21–50 commits', 'more than 50 commits']

export const codingDays = days.filter((day) => day.level !== null && day.level > 0).length
export const countedDays = days.filter((day) => day.level !== null).length

export function YearDots() {
  const cell = 12
  return (
    <svg
      viewBox={`0 0 ${31 * cell} ${12 * cell}`}
      className={styles.chart}
      role="img"
      aria-label={`Every day of 2026 as a dot, one row per month. ${codingDays} of the ${countedDays} days through December 10 are filled: days I committed code.`}
    >
      {days.map((day) => {
        const cx = (day.day - 1) * cell + cell / 2
        const cy = day.month * cell + cell / 2
        const style = cssVars({ '--i': day.index, '--step': '3ms', '--d': '450ms' })
        if (day.level === null) {
          return <circle key={day.index} cx={cx} cy={cy} r={1} fill="currentColor" opacity={0.4} className={styles.pop} style={style} />
        }
        const title = `${dayFormat.format(day.date)}: ${LEVEL_LABELS[day.level]}`
        if (day.level === 0) {
          return (
            <circle key={day.index} cx={cx} cy={cy} r={2.7} fill="none" stroke="currentColor" strokeWidth={0.9} opacity={0.55} className={styles.pop} style={style}>
              <title>{title}</title>
            </circle>
          )
        }
        return (
          <circle key={day.index} cx={cx} cy={cy} r={1.9 + day.level * 0.7} fill="currentColor" className={styles.pop} style={style}>
            <title>{title}</title>
          </circle>
        )
      })}
    </svg>
  )
}

/* ── The short version: fewer clients, more software ───────── */

export function Balance() {
  const pivotX = 160
  const beamY = 150
  const clients = Array.from({ length: practice.clients.billed }, (_, i) => {
    const row = i < 4 ? 0 : i < 8 ? 1 : 2
    const col = row < 2 ? i % 4 : i - 8
    const offset = row === 2 ? 7.5 : 0
    return { cx: 52.5 + col * 15 + offset, cy: beamY - 8 - row * 14.5 }
  })
  const projects = Array.from({ length: practice.sideProjects.total }, (_, i) => ({
    x: 208.75 + (i % 6) * 12.5,
    y: beamY - 11.5 - Math.floor(i / 6) * 12.5,
  }))

  return (
    <svg
      viewBox="0 0 320 196"
      className={styles.chart}
      role="img"
      aria-label={`A balance tipping toward ${practice.sideProjects.total} side projects, against ${practice.clients.billed} clients.`}
    >
      <g className={styles.tilt} style={cssVars({ '--angle': '6deg', '--d': '1500ms', transformOrigin: `${pivotX}px ${beamY}px` })}>
        <line x1={28} y1={beamY} x2={292} y2={beamY} stroke="currentColor" strokeWidth={3} strokeLinecap="round" />
        {clients.map((dot, i) => (
          <circle key={`c${i}`} cx={dot.cx} cy={dot.cy} r={6.5} fill="currentColor" className={styles.pop} style={cssVars({ '--i': i, '--step': '45ms', '--d': '350ms' })} />
        ))}
        {projects.map((square, i) => (
          <rect
            key={`p${i}`}
            x={square.x}
            y={square.y}
            width={10}
            height={10}
            rx={1.5}
            className={`${styles.pop} fill-accent`}
            style={cssVars({ '--i': i, '--step': '28ms', '--d': '700ms' })}
          />
        ))}
      </g>
      <path d={`M${pivotX} ${beamY + 2} L${pivotX - 17} 186 L${pivotX + 17} 186 Z`} fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" />
      <line x1={112} y1={186} x2={208} y2={186} stroke="currentColor" strokeWidth={2} strokeLinecap="round" />
    </svg>
  )
}

/* ── Leads: 35 dots, 9 wins, 8 through people I know ───────── */

export function LeadDots() {
  const { total, won, wonThroughPeopleIKnow } = practice.leads
  return (
    <svg
      viewBox="0 0 140 100"
      className={styles.chart}
      role="img"
      aria-label={`${total} leads as dots. ${won} became work, ${wonThroughPeopleIKnow} of them through people I know.`}
    >
      {Array.from({ length: total }, (_, i) => {
        const cx = (i % 7) * 20 + 10
        const cy = Math.floor(i / 7) * 20 + 10
        const style = cssVars({ '--i': i, '--step': '30ms', '--d': '350ms' })
        if (i < wonThroughPeopleIKnow) return <circle key={i} cx={cx} cy={cy} r={7.5} className={`${styles.pop} fill-accent`} style={style} />
        if (i < won) return <circle key={i} cx={cx} cy={cy} r={7.5} fill="currentColor" className={styles.pop} style={style} />
        return <circle key={i} cx={cx} cy={cy} r={6.8} fill="none" stroke="currentColor" strokeWidth={1.4} opacity={0.6} className={styles.pop} style={style} />
      })}
    </svg>
  )
}

/* ── Clients: a hundred squares of client weeks ─────────────── */

export function WeeksWaffle() {
  const share = practice.clients.topFourWeeksShare
  return (
    <svg viewBox="0 0 100 100" className={styles.chart} role="img" aria-label={`${share} of every 100 client weeks went to my four biggest clients.`}>
      {Array.from({ length: 100 }, (_, i) => {
        const x = (i % 10) * 10
        const y = Math.floor(i / 10) * 10
        const style = cssVars({ '--i': i, '--step': '9ms', '--d': '350ms' })
        return i < share ? (
          <rect key={i} x={x + 1} y={y + 1} width={8} height={8} rx={1.5} className={`${styles.pop} fill-accent`} style={style} />
        ) : (
          <rect key={i} x={x + 1.6} y={y + 1.6} width={6.8} height={6.8} rx={1.2} fill="none" stroke="currentColor" strokeWidth={1} opacity={0.6} className={styles.pop} style={style} />
        )
      })}
    </svg>
  )
}

/* ── Meetings: the average meeting shrinks from 50 to 38 ────── */

export function MeetingBlocks() {
  const { averageMinutes, averageMinutesLastYear } = practice.meetings
  const perMinute = 2
  const top = 12
  const lastYear = averageMinutesLastYear * perMinute
  const thisYear = averageMinutes * perMinute
  return (
    <svg
      viewBox="0 0 220 146"
      className={styles.chart}
      role="img"
      aria-label={`Two calendar blocks: the average meeting ran ${averageMinutesLastYear} minutes in 2025 and ${averageMinutes} in 2026.`}
    >
      <line x1={0} y1={top + 60 * perMinute} x2={220} y2={top + 60 * perMinute} stroke="currentColor" strokeWidth={1} strokeDasharray="3 3" opacity={0.55} />
      <text x={220} y={top + 60 * perMinute + 12} textAnchor="end" fill="currentColor" fontSize={9} opacity={0.8}>
        1 hour
      </text>
      <rect x={1} y={top} width={102} height={lastYear} rx={6} fill="none" stroke="currentColor" strokeWidth={1.5} strokeDasharray="5 4" />
      <text x={11} y={top + 17} fill="currentColor" fontSize={9}>2025</text>
      <text x={11} y={top + 36} fill="currentColor" fontSize={16} letterSpacing={-0.4}>
        {averageMinutesLastYear} min
      </text>
      <rect
        x={117}
        y={top}
        width={102}
        height={thisYear}
        rx={6}
        className={`${styles.shrink} fill-accent`}
        style={cssVars({ '--from': lastYear / thisYear, '--d': '700ms' })}
      />
      <text x={127} y={top + 17} fill="currentColor" fontSize={9}>2026</text>
      <text x={127} y={top + 36} fill="currentColor" fontSize={16} letterSpacing={-0.4}>
        {averageMinutes} min
      </text>
    </svg>
  )
}

/* ── Email: one in five went out on a weekend ──────────────── */

export function Envelopes() {
  return (
    <svg viewBox="0 0 270 44" className={styles.chart} role="img" aria-label="Five envelopes, one highlighted: one in five emails went out on a weekend.">
      {Array.from({ length: 5 }, (_, i) => {
        const x = i * 54 + 2
        const weekend = i === 4
        return (
          <g key={i} className={styles.pop} style={cssVars({ '--i': i, '--step': '110ms', '--d': '400ms' })}>
            <rect x={x} y={4} width={50} height={36} rx={3} strokeWidth={1.6} className={weekend ? 'fill-accent stroke-accent' : 'stroke-content'} fill={weekend ? undefined : 'none'} />
            <path d={`M${x + 2} 7 L${x + 25} 25 L${x + 48} 7`} fill="none" strokeWidth={1.6} strokeLinejoin="round" style={{ stroke: weekend ? 'rgb(var(--bg))' : 'currentColor' }} />
          </g>
        )
      })}
    </svg>
  )
}

/* ── Designers in Residence: 5 of 11 engagements ───────────── */

export function ResidentPeople() {
  const { led, engagements } = practice.residents
  return (
    <svg viewBox="0 0 242 30" className={styles.chart} role="img" aria-label={`${engagements} client engagements as people, ${led} of them led by a Designer in Residence.`}>
      {Array.from({ length: engagements }, (_, i) => {
        const x = i * 22
        const isResident = i < led
        return (
          <g key={i} className={styles.pop} style={cssVars({ '--i': i, '--step': '70ms', '--d': '400ms' })}>
            <circle cx={x + 11} cy={8} r={5.5} strokeWidth={1.5} className={isResident ? 'fill-accent stroke-accent' : 'stroke-content'} fill={isResident ? undefined : 'none'} />
            <path d={`M${x + 2.5} 28 C${x + 2.5} 17 ${x + 19.5} 17 ${x + 19.5} 28 Z`} strokeWidth={1.5} strokeLinejoin="round" className={isResident ? 'fill-accent stroke-accent' : 'stroke-content'} fill={isResident ? undefined : 'none'} />
          </g>
        )
      })}
    </svg>
  )
}

/* ── Side projects: 11 before 2026, 19 in it ───────────────── */

export function PlaygroundStrip({ earlier, current }: { earlier: number; current: number }) {
  const total = earlier + current
  return (
    <svg viewBox={`0 0 ${total * 10} 10`} className={styles.chart} role="img" aria-label={`${earlier} playground projects from 2016 to 2025, then ${current} in 2026.`}>
      {Array.from({ length: total }, (_, i) => {
        const style = cssVars({ '--i': i, '--step': '35ms', '--d': '400ms' })
        return i < earlier ? (
          <circle key={i} cx={i * 10 + 5} cy={5} r={3.4} fill="none" stroke="currentColor" strokeWidth={1.1} opacity={0.65} className={styles.pop} style={style} />
        ) : (
          <circle key={i} cx={i * 10 + 5} cy={5} r={3.9} className={`${styles.pop} fill-accent`} style={style} />
        )
      })}
    </svg>
  )
}

/* ── After midnight: a 24-hour clock of commits ────────────── */

function hourLabel(hour: number) {
  const display = hour % 12 === 0 ? 12 : hour % 12
  return `${display}${hour < 12 ? 'am' : 'pm'}`
}

function clockPoint(hour: number, radius: number) {
  const angle = (hour / 24) * Math.PI * 2 - Math.PI / 2
  // Rounded so the server and the browser print identical coordinates.
  const round = (value: number) => Math.round(value * 100) / 100
  return { x: round(Math.cos(angle) * radius), y: round(Math.sin(angle) * radius) }
}

export function CommitClock() {
  const inner = 92
  const length = 104
  const max = Math.max(...commitHours)
  const arcRadius = inner + length + 16
  const arcStart = clockPoint(0, arcRadius)
  const arcEnd = clockPoint(5, arcRadius)
  const arcLabel = clockPoint(2.5, arcRadius + 14)

  return (
    <figure>
      <svg
        viewBox="-240 -240 480 480"
        className={styles.chart}
        role="img"
        aria-label="Commits by hour on a 24-hour clock. The busiest hour is 4 to 5pm, with a second peak from 11pm to midnight. Hours from midnight to 5am are highlighted."
      >
        <circle r={inner - 12} fill="none" stroke="currentColor" strokeWidth={1} opacity={0.4} />
        {[0, 6, 12, 18].map((hour) => {
          const p = clockPoint(hour, inner - 30)
          return (
            <text key={hour} x={p.x} y={p.y} textAnchor="middle" dominantBaseline="central" fill="currentColor" fontSize={15} opacity={0.8}>
              {hourLabel(hour)}
            </text>
          )
        })}
        <path
          d={`M ${arcStart.x} ${arcStart.y} A ${arcRadius} ${arcRadius} 0 0 1 ${arcEnd.x} ${arcEnd.y}`}
          fill="none"
          strokeWidth={2.5}
          strokeLinecap="round"
          pathLength={1}
          className={`${styles.draw} stroke-accent`}
          style={cssVars({ '--d': '1300ms' })}
        />
        <text x={arcLabel.x} y={arcLabel.y} dominantBaseline="central" fontSize={17} className={`${styles.fade} fill-accent`} style={cssVars({ '--d': '1700ms' })}>
          After midnight
        </text>
        {commitHours.map((count, hour) => {
          const a = clockPoint(hour + 0.5, inner)
          const b = clockPoint(hour + 0.5, inner + (count / max) * length)
          return (
            <line
              key={hour}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              pathLength={1}
              strokeWidth={11}
              strokeLinecap="round"
              className={`${styles.draw} ${hour < 5 ? 'stroke-accent' : 'stroke-content'}`}
              style={cssVars({ '--i': hour, '--step': '35ms', '--d': '350ms' })}
            >
              <title>{`${hourLabel(hour)}–${hourLabel((hour + 1) % 24)}: ${count} commits`}</title>
            </line>
          )
        })}
      </svg>
      <table className="sr-only">
        <caption>Commits by hour of day, 2026</caption>
        <tbody>
          {commitHours.map((count, hour) => (
            <tr key={hour}>
              <th scope="row">{`${hourLabel(hour)}–${hourLabel((hour + 1) % 24)}`}</th>
              <td>{count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}

/* ── September: commits by month ───────────────────────────── */

export function MonthBars() {
  const max = Math.max(...commitMonths)
  const peak = commitMonths.indexOf(max)
  const base = 128
  const height = 104
  const width = 13

  return (
    <figure>
      <svg viewBox="0 0 240 146" className={styles.chart} role="img" aria-label={`Commits by month. ${MONTH_NAMES[peak]} is the tallest, with ${formatNumber(max)}.`}>
        {commitMonths.map((count, month) => {
          const x = month * 20 + 3.5
          const top = base - (count / max) * height
          const r = Math.min(3, (base - top) / 2)
          const d = `M${x} ${base} V${top + r} Q${x} ${top} ${x + r} ${top} H${x + width - r} Q${x + width} ${top} ${x + width} ${top + r} V${base} Z`
          return (
            <g key={month}>
              <path d={d} className={`${styles.grow} ${month === peak ? 'fill-accent' : ''}`} fill={month === peak ? undefined : 'currentColor'} style={cssVars({ '--i': month, '--step': '55ms', '--d': '350ms' })}>
                <title>{`${MONTH_NAMES[month]}: ${formatNumber(count)} commits`}</title>
              </path>
              <text x={x + width / 2} y={base + 13} textAnchor="middle" fill="currentColor" fontSize={9} opacity={month === peak ? 1 : 0.75}>
                {MONTH_INITIALS[month]}
              </text>
            </g>
          )
        })}
        <text x={peak * 20 + 3.5 + width / 2} y={base - height - 6} textAnchor="middle" fill="currentColor" fontSize={10} className={styles.fade} style={cssVars({ '--d': '1200ms' })}>
          {formatNumber(max)}
        </text>
      </svg>
      <table className="sr-only">
        <caption>Commits by month, 2026</caption>
        <tbody>
          {commitMonths.map((count, month) => (
            <tr key={month}>
              <th scope="row">{MONTH_NAMES[month]}</th>
              <td>{count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}

/* ── Writing: essays stacked by month ──────────────────────── */

export function EssayStacks() {
  const stacks = new Map<number, number>()
  return (
    <svg
      viewBox="0 0 240 102"
      className={styles.chart}
      role="img"
      aria-label={`${essays.length} essays stacked by month: 2 in February, 1 in March, 1 in August, then 4 in September, 3 in October, 1 in November and 2 so far in December.`}
    >
      {MONTH_INITIALS.map((initial, month) => (
        <text key={month} x={month * 20 + 10} y={99} textAnchor="middle" fill="currentColor" fontSize={9} opacity={0.75}>
          {initial}
        </text>
      ))}
      <line x1={0} y1={87} x2={240} y2={87} stroke="currentColor" strokeWidth={1} opacity={0.35} />
      {essays.map((essay, i) => {
        const month = Number(essay.date.slice(5, 7)) - 1
        const level = stacks.get(month) ?? 0
        stacks.set(month, level + 1)
        const recent = essay.date >= essayBurstStart
        return (
          <circle
            key={essay.slug}
            cx={month * 20 + 10}
            cy={78 - level * 15}
            r={6.4}
            className={`${styles.pop} ${recent ? 'fill-accent' : ''}`}
            fill={recent ? undefined : 'currentColor'}
            style={cssVars({ '--i': i, '--step': '80ms', '--d': '350ms' })}
          >
            <title>{essay.title}</title>
          </circle>
        )
      })}
    </svg>
  )
}

/* ── Timeline: how much of the year each quarter covers ────── */

export function QuarterRing({ quarter }: { quarter: number }) {
  const r = 16
  const angle = (quarter / 4) * Math.PI * 2
  const end = { x: Math.round(Math.sin(angle) * r * 100) / 100, y: Math.round(-Math.cos(angle) * r * 100) / 100 }
  return (
    <svg viewBox="-20 -20 40 40" className={styles.chart} aria-hidden="true">
      <circle r={r} fill="none" stroke="currentColor" strokeWidth={3} opacity={0.25} />
      {quarter === 4 ? (
        <circle r={r} fill="none" strokeWidth={3.5} pathLength={1} transform="rotate(-90)" className={`${styles.draw} stroke-accent`} style={cssVars({ '--d': '300ms' })} />
      ) : (
        <path
          d={`M0 ${-r} A ${r} ${r} 0 ${quarter > 2 ? 1 : 0} 1 ${end.x} ${end.y}`}
          fill="none"
          strokeWidth={3.5}
          strokeLinecap="round"
          pathLength={1}
          className={`${styles.draw} stroke-accent`}
          style={cssVars({ '--d': '300ms' })}
        />
      )}
    </svg>
  )
}

export function Swatch({ kind }: { kind: 'accent' | 'solid' | 'ring' | 'accent-square' | 'ring-square' }) {
  return (
    <svg viewBox="0 0 10 10" className={styles.swatch} aria-hidden="true">
      {kind === 'accent' && <circle cx={5} cy={5} r={5} className="fill-accent" />}
      {kind === 'solid' && <circle cx={5} cy={5} r={5} fill="currentColor" />}
      {kind === 'ring' && <circle cx={5} cy={5} r={4.3} fill="none" stroke="currentColor" strokeWidth={1.4} />}
      {kind === 'accent-square' && <rect width={10} height={10} rx={2} className="fill-accent" />}
      {kind === 'ring-square' && <rect x={0.7} y={0.7} width={8.6} height={8.6} rx={1.6} fill="none" stroke="currentColor" strokeWidth={1.4} />}
    </svg>
  )
}
