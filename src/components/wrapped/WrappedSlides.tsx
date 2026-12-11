'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import {
  commitMonths,
  earlierPlaygroundCount,
  essays,
  nightStats,
  playgroundProjects,
  practice,
  quarters,
  talks,
  themeEssaySlugs,
  wrappedSource,
} from '@/data/wrapped2026'
import {
  Balance,
  CommitClock,
  CountUp,
  EssayStacks,
  Envelopes,
  LeadDots,
  MeetingBlocks,
  MonthBars,
  PlaygroundStrip,
  QuarterRing,
  ResidentPeople,
  Swatch,
  WeeksWaffle,
  YearDots,
  codingDays,
  countedDays,
  cssVars,
  formatNumber,
} from './WrappedCharts'
import { useStory } from './storyContext'
import styles from './Wrapped.module.css'

export type StoryTheme = 'blue' | 'ink' | 'lime' | 'paper' | 'coral' | 'pink'

export type StorySlide = {
  id: string
  label: string
  theme: StoryTheme
  /** How long the page stays before the story moves on, in milliseconds. */
  duration: number
  content: ReactNode
}

const DATA_PAGE = 8000
const LIST_PAGE = 11000

/** A line that rises into place; `d` delays it in milliseconds. */
function Rise({ d = 0, className = '', children }: { d?: number; className?: string; children: ReactNode }) {
  return (
    <p className={`${styles.rise} ${className}`} style={cssVars({ '--d': `${d}ms` })}>
      {children}
    </p>
  )
}

function Lead({ kicker, big, headline }: { kicker: string; big: ReactNode; headline: ReactNode }) {
  return (
    <div className={styles.stack} style={cssVars({ '--gap': 3.5 })}>
      <Rise className={`${styles.kicker} text-text-muted`}>{kicker}</Rise>
      <Rise d={80} className={`${styles.big} text-text-strong`}>
        {big}
      </Rise>
      <Rise d={180} className={`${styles.headline} text-text-strong`}>
        {headline}
      </Rise>
    </div>
  )
}

/** "8 of 9" with a small "of", so two-digit counts still fit the width. */
function OutOf({ part, whole }: { part: number; whole: number }) {
  return (
    <>
      {part}
      <span className={styles.unit}>of</span>
      {whole}
    </>
  )
}

function Arrow() {
  return (
    <svg viewBox="0 0 16 16" width="0.9em" height="0.9em" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 8h10M9 4l4 4-4 4" />
    </svg>
  )
}

function Replay() {
  const { restart } = useStory()
  return (
    <button type="button" className={styles.button} onClick={restart}>
      <svg viewBox="0 0 16 16" width="1em" height="1em" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
        <path d="M2.5 8a5.5 5.5 0 1 0 1.8-4.1M2.5 2.5v3h3" />
      </svg>
      Watch again
    </button>
  )
}

const essayBySlug = new Map(essays.map((essay) => [essay.slug, essay]))
const peakMonth = commitMonths.indexOf(Math.max(...commitMonths))
const totalCommits = commitMonths.reduce((sum, count) => sum + count, 0)

export const slides: StorySlide[] = [
  {
    id: 'cover',
    label: '2026, a year in review',
    theme: 'blue',
    duration: 6500,
    content: (
      <>
        <div className={styles.stack} style={cssVars({ '--gap': 3 })}>
          <Rise className={`${styles.kicker} text-text-muted`}>Year in review</Rise>
          <Rise d={80} className={`${styles.huge} text-text-strong`}>
            2026
          </Rise>
          <Rise d={200} className={`${styles.headline} text-text-strong`}>
            Fewer clients, more of my own software, and a lot of late nights.
          </Rise>
        </div>
        <div className={`${styles.stack} ${styles.push}`} style={cssVars({ '--gap': 3 })}>
          <YearDots />
          <Rise d={900} className={`${styles.small} text-text-muted`}>
            Every day of the year. Filled dots are the {codingDays} of {countedDays} days so far that I wrote code.
          </Rise>
          <p className={`${styles.small} ${styles.hint} ${styles.rise} text-text-strong`} style={cssVars({ '--d': '1400ms' })}>
            <span className="tablet:hidden">Tap to begin</span>
            <span className="hidden tablet:inline">Click or press → to begin</span>
            <span className={styles.nudge} style={cssVars({ '--d': '2000ms' })}>
              <Arrow />
            </span>
          </p>
        </div>
      </>
    ),
  },
  {
    id: 'short-version',
    label: 'The short version',
    theme: 'ink',
    duration: DATA_PAGE,
    content: (
      <>
        <div className={styles.stack} style={cssVars({ '--gap': 3.5 })}>
          <Rise className={`${styles.kicker} text-text-muted`}>The short version</Rise>
          <Rise d={100} className={`${styles.quote} text-text-strong`}>
            I worked with fewer clients and built more of my own software than ever.
          </Rise>
        </div>
        <div className={`${styles.stack} ${styles.push}`} style={cssVars({ '--gap': 4 })}>
          <Balance />
          <div className="grid grid-cols-2 gap-4">
            <Rise d={500} className={`${styles.lede} text-text-strong`}>
              {practice.clients.billed} clients
              <br />
              <span className="text-text-muted">down from {practice.clients.billedLastYear}</span>
            </Rise>
            <Rise d={900} className={`${styles.lede} text-right text-text-strong`}>
              {practice.sideProjects.total} side projects
              <br />
              <span className="text-text-muted">{practice.sideProjects.playground} on my playground</span>
            </Rise>
          </div>
        </div>
      </>
    ),
  },
  {
    id: 'leads',
    label: 'Leads',
    theme: 'lime',
    duration: DATA_PAGE,
    content: (
      <>
        <Lead
          kicker="Leads"
          big={<OutOf part={practice.leads.wonThroughPeopleIKnow} whole={practice.leads.won} />}
          headline="wins came through people I know."
        />
        <div className={`${styles.stack} ${styles.push}`} style={cssVars({ '--gap': 4 })}>
          <div className="w-[72%]">
            <LeadDots />
          </div>
          <div className={`${styles.legend} ${styles.fade} text-text-strong`} style={cssVars({ '--d': '1300ms' })}>
            <span>
              <Swatch kind="accent" /> Through people I know
            </span>
            <span>
              <Swatch kind="solid" /> Another way
            </span>
            <span>
              <Swatch kind="ring" /> Didn’t become work
            </span>
          </div>
          <Rise d={1500} className={`${styles.lede} text-text-body`}>
            {practice.leads.total} leads came in and {practice.leads.won} became work, about a quarter, the same rate as 2025.
          </Rise>
        </div>
      </>
    ),
  },
  {
    id: 'clients',
    label: 'Clients',
    theme: 'paper',
    duration: DATA_PAGE,
    content: (
      <>
        <Lead
          kicker="Clients"
          big={
            <>
              <CountUp value={practice.clients.topFourWeeksShare} />%
            </>
          }
          headline="of my client weeks went to just four clients."
        />
        <div className={`${styles.stack} ${styles.push}`} style={cssVars({ '--gap': 4 })}>
          <div className="grid grid-cols-[52%_1fr] items-end gap-5">
            <WeeksWaffle />
            <div className={`${styles.legend} ${styles.fade} flex-col text-text-strong`} style={cssVars({ '--d': '1400ms' })}>
              <span>
                <Swatch kind="accent-square" /> My four biggest clients
              </span>
              <span>
                <Swatch kind="ring-square" /> Everyone else
              </span>
            </div>
          </div>
          <Rise d={1500} className={`${styles.lede} text-text-body`}>
            I billed {practice.clients.billed} clients, down from {practice.clients.billedLastYear}, and {practice.clients.newClients} were new. In 2025 my top four took {practice.clients.topFourWeeksShareLastYear}%.
          </Rise>
        </div>
      </>
    ),
  },
  {
    id: 'meetings',
    label: 'Meetings',
    theme: 'coral',
    duration: DATA_PAGE,
    content: (
      <>
        <Lead
          kicker="Meetings"
          big={
            <>
              <CountUp value={practice.meetings.averageMinutes} />
              <span className={styles.unit}>min</span>
            </>
          }
          headline={`was my average meeting, down from ${practice.meetings.averageMinutesLastYear}.`}
        />
        <div className={`${styles.stack} ${styles.push}`} style={cssVars({ '--gap': 5 })}>
          <MeetingBlocks />
          <Rise d={1500} className={`${styles.lede} text-text-body`}>
            {practice.meetings.hours} hours in meetings, down from {practice.meetings.hoursLastYear}. And {practice.meetings.newOrganizations} of the {practice.meetings.organizations} organizations I met were new.
          </Rise>
        </div>
      </>
    ),
  },
  {
    id: 'email',
    label: 'Email',
    theme: 'pink',
    duration: DATA_PAGE,
    content: (
      <>
        <Lead
          kicker="Email"
          big={<CountUp value={practice.email.people} />}
          headline={`people emailed, up from ${practice.email.peopleLastYear}, at ${practice.email.organizations} organizations.`}
        />
        <div className={`${styles.stack} ${styles.push}`} style={cssVars({ '--gap': 5 })}>
          <Envelopes />
          <Rise d={1100} className={`${styles.lede} text-text-body`}>
            One in five went out on a weekend, up from one in eight. My busiest hour moved from {practice.email.peakHourLastYear} to {practice.email.peakHour}.
          </Rise>
        </div>
      </>
    ),
  },
  {
    id: 'residents',
    label: 'Designers in Residence',
    theme: 'blue',
    duration: DATA_PAGE,
    content: (
      <>
        <Lead
          kicker="Designers in Residence"
          big={<OutOf part={practice.residents.led} whole={practice.residents.engagements} />}
          headline="client engagements were led by a Designer in Residence, nearly half."
        />
        <div className={`${styles.stack} ${styles.push}`} style={cssVars({ '--gap': 5 })}>
          <ResidentPeople />
          <Rise d={1300} className={`${styles.lede} text-text-body`}>
            Up from {practice.residents.ledLastYear} of {practice.residents.engagementsLastYear} in 2025. And {practice.residents.offeredWon} of the {practice.residents.offered} leads I offered a resident became work, up from {practice.residents.offeredWonLastYear} of {practice.residents.offeredLastYear}.
          </Rise>
        </div>
      </>
    ),
  },
  {
    id: 'side-projects',
    label: 'Side projects',
    theme: 'lime',
    duration: LIST_PAGE,
    content: (
      <>
        <Lead
          kicker="Side projects"
          big={<CountUp value={playgroundProjects.length} />}
          headline="new projects on my playground, more than the ten years before it combined."
        />
        <div className={`${styles.stack} ${styles.push}`} style={cssVars({ '--gap': 4.5 })}>
          <div className={styles.stack} style={cssVars({ '--gap': 1.5 })}>
            <PlaygroundStrip earlier={earlierPlaygroundCount} current={playgroundProjects.length} />
            <div
              className={`${styles.date} ${styles.fade} grid text-text-muted`}
              style={cssVars({ '--d': '1200ms', gridTemplateColumns: `${earlierPlaygroundCount}fr ${playgroundProjects.length}fr` })}
            >
              <span>2016–2025</span>
              <span>2026</span>
            </div>
          </div>
          <ul className={`${styles.tagWall} text-text-strong`}>
            {playgroundProjects.map((project, i) => (
              <li key={project.slug} className={`${styles.tag} ${styles.rise}`} style={cssVars({ '--d': `${1100 + i * 60}ms` })}>
                <Link href={`/playground/${project.slug}`} title={project.tagline}>
                  {project.name}
                </Link>
              </li>
            ))}
          </ul>
          <Rise d={2400} className={`${styles.small} text-text-muted`}>
            Plus {practice.sideProjects.total - practice.sideProjects.playground} more that never made it to the playground, for {practice.sideProjects.total} in all.
          </Rise>
        </div>
      </>
    ),
  },
  {
    id: 'after-midnight',
    label: 'After midnight',
    theme: 'ink',
    duration: DATA_PAGE,
    content: (
      <>
        <Lead kicker="Late nights" big={<CountUp value={nightStats.nightsAfterMidnight} />} headline="nights I committed code after midnight. Nearly one in three." />
        <div className={`${styles.stack} ${styles.push}`} style={cssVars({ '--gap': 4 })}>
          <div className="mx-auto w-[90%]">
            <CommitClock />
          </div>
          <Rise d={1600} className={`${styles.lede} text-text-body`}>
            My busiest hour was 4 to 5pm, with a second peak from 11pm to midnight.
          </Rise>
        </div>
      </>
    ),
  },
  {
    id: 'busiest-month',
    label: 'Busiest month of code',
    theme: 'coral',
    duration: DATA_PAGE,
    content: (
      <>
        <Lead kicker="Code" big={<CountUp value={commitMonths[peakMonth]} />} headline="commits in September, my busiest month of code." />
        <div className={`${styles.stack} ${styles.push}`} style={cssVars({ '--gap': 4 })}>
          <MonthBars />
          <Rise d={1400} className={`${styles.lede} text-text-body`}>
            {formatNumber(totalCommits)} commits in all, across 36 repositories.
          </Rise>
        </div>
      </>
    ),
  },
  {
    id: 'essays',
    label: 'Essays',
    theme: 'paper',
    duration: DATA_PAGE,
    content: (
      <>
        <Lead
          kicker="Writing"
          big={<CountUp value={practice.essays.total} />}
          headline={`essays, double last year. Ten came in the last 12 weeks.`}
        />
        <div className={`${styles.stack} ${styles.push}`} style={cssVars({ '--gap': 4 })}>
          <EssayStacks />
          <div className={`${styles.legend} ${styles.fade} text-text-strong`} style={cssVars({ '--d': '1700ms' })}>
            <span>
              <Swatch kind="accent" /> From September 17 on
            </span>
            <span>
              <Swatch kind="solid" /> Earlier
            </span>
          </div>
        </div>
      </>
    ),
  },
  {
    id: 'themes',
    label: 'What I wrote about',
    theme: 'blue',
    duration: LIST_PAGE,
    content: (
      <>
        <div className={styles.stack} style={cssVars({ '--gap': 4 })}>
          <Rise className={`${styles.kicker} text-text-muted`}>What I wrote about</Rise>
          <Rise d={100} className={`${styles.quote} text-text-strong`}>
            <span className="text-text-chat">“</span>What is a designer for when AI can make anything?<span className="text-text-chat">”</span>
          </Rise>
          <Rise d={350} className={`${styles.lede} text-text-body`}>
            Nearly every essay circled that question. My answer kept landing on judgment, and on designers who build.
          </Rise>
        </div>
        <ul className={`${styles.list} ${styles.push}`}>
          {themeEssaySlugs.map((slug, i) => {
            const essay = essayBySlug.get(slug)
            if (!essay) return null
            return (
              <li key={slug} className={`${styles.row} ${styles.rise}`} style={cssVars({ '--d': `${700 + i * 120}ms`, gridTemplateColumns: '1fr auto' })}>
                <Link href={`/notes/${slug}`} className="text-text-strong">
                  {essay.title}
                </Link>
                <Arrow />
              </li>
            )
          })}
        </ul>
      </>
    ),
  },
  {
    id: 'talks',
    label: 'Talks',
    theme: 'pink',
    duration: DATA_PAGE,
    content: (
      <>
        <Lead kicker="Talks" big={<CountUp value={talks.length} />} headline="talks this year, starting in Tokyo." />
        <ul className={`${styles.list} ${styles.push}`}>
          {talks.map((talk, i) => (
            <li key={talk.name} className={`${styles.row} ${styles.rise}`} style={cssVars({ '--d': `${600 + i * 150}ms` })}>
              <span className={`${styles.date} text-text-muted`}>{talk.date}</span>
              <span className="text-text-strong">
                {talk.name}
                <br />
                <span className="text-text-muted">{talk.detail}</span>
              </span>
            </li>
          ))}
        </ul>
      </>
    ),
  },
  ...quarters.map((quarter, q): StorySlide => ({
    id: `timeline-${quarter.label.toLowerCase()}`,
    label: `${quarter.label}, ${quarter.months}`,
    theme: (['lime', 'coral', 'pink', 'paper'] as const)[q],
    duration: LIST_PAGE,
    content: (
      <>
        <div className={styles.stack} style={cssVars({ '--gap': 3.5 })}>
          <Rise className={`${styles.kicker} text-text-muted`}>{`Timeline · ${quarter.months}`}</Rise>
          <div className="flex items-end justify-between">
            <Rise d={80} className={`${styles.big} text-text-strong`}>
              {quarter.label}
            </Rise>
            <div className={`${styles.rise} w-[24%]`} style={cssVars({ '--d': '150ms' })}>
              <QuarterRing quarter={q + 1} />
            </div>
          </div>
        </div>
        <ul className={`${styles.list} ${styles.push}`}>
          {quarter.items.map((item, i) => (
            <li key={item.text} className={`${styles.row} ${styles.rise}`} style={cssVars({ '--d': `${350 + i * 110}ms` })}>
              <span className={`${styles.date} text-text-muted`}>{item.date}</span>
              <span className="text-text-strong">{item.text}</span>
            </li>
          ))}
        </ul>
      </>
    ),
  })),
  {
    id: 'outro',
    label: 'That was 2026',
    theme: 'ink',
    duration: LIST_PAGE,
    content: (
      <>
        <div className={styles.stack} style={cssVars({ '--gap': 3 })}>
          <Rise className={`${styles.kicker} text-text-muted`}>That was</Rise>
          <Rise d={80} className={`${styles.huge} text-text-strong`}>
            2026
          </Rise>
          <Rise d={200} className={`${styles.headline} text-text-strong`}>
            Thanks for reading. Here’s to 2027.
          </Rise>
        </div>
        <div className={`${styles.stack} ${styles.push}`} style={cssVars({ '--gap': 5 })}>
          <ul className={styles.list}>
            {[
              { href: '/playground', text: 'Play with the projects' },
              { href: '/notes', text: 'Read the essays' },
              { href: '/working-together', text: 'Work with me' },
            ].map((link, i) => (
              <li key={link.href} className={`${styles.row} ${styles.rise}`} style={cssVars({ '--d': `${500 + i * 120}ms`, gridTemplateColumns: '1fr auto' })}>
                <Link href={link.href} className="text-text-strong">
                  {link.text}
                </Link>
                <Arrow />
              </li>
            ))}
          </ul>
          <div className={`${styles.rise} flex`} style={cssVars({ '--d': '900ms' })}>
            <Replay />
          </div>
          <Rise d={1100} className={`${styles.small} text-text-subtle`}>
            Sources: {wrappedSource.practice} Commits exclude one batch of automated illustration imports.
          </Rise>
        </div>
      </>
    ),
  },
]
