// Public numbers for the unlisted /2026 year-in-review page.
// The portfolio repository is public: keep revenue, client shares, rates,
// lead names and personal moments out of this file.

export const wrappedSource = {
  github: 'GitHub, 36 repositories, commits I authored from January 1 to December 10, 2026, in local time. Excludes one batch of automated illustration imports.',
  playground: 'The playground at gabrielvaldivia.com/playground, December 10, 2026.',
}

/**
 * One character per day of 2026, January 1 first.
 * 0 = no commits, 1 = 1–5, 2 = 6–20, 3 = 21–50, 4 = more than 50, - = after December 10.
 */
export const commitDays = '00211122000001001110200012200002120000110132210003233330034201333223112101201322121022212120001112232443213434224332422222323322242222232221214222212221212201002111001000000111231042210320212122110332232310011333343244301431232322332213224422423324432231134143442432332342212003210224444341121222332122411212110021211003323131221200022111012220---------------------'

/** Commits by hour of day, midnight first. */
export const commitHours = [362, 132, 27, 4, 2, 1, 1, 55, 182, 178, 366, 409, 404, 377, 412, 335, 478, 399, 252, 228, 227, 292, 326, 434]

export const nightStats = {
  nightsAfterMidnight: 104,
  lateShare: 22, // percent of commits between 10pm and 5am
  earlyShare: 1, // percent of commits before 8am
  peakHour: 16,
  secondPeakHour: 23,
}

export type WrappedProject = {
  name: string
  slug: string
  tagline: string
  /** Month the build started, 1–12. */
  month: number
}

/** The 19 projects added to the playground in 2026, in build order. */
export const playgroundProjects: WrappedProject[] = [
  { name: 'Big Year', slug: 'big-year', tagline: 'A calendar for all-day events', month: 1 },
  { name: 'Promptly', slug: 'promptly', tagline: 'Auto-scrolling teleprompter', month: 1 },
  { name: 'Senso', slug: 'senso', tagline: 'News through an ancient lens', month: 2 },
  { name: 'Katamari', slug: 'katamari', tagline: 'Social photo grid', month: 2 },
  { name: 'Falkor', slug: 'falkor', tagline: 'Collaborative storytelling with AI', month: 2 },
  { name: 'Slackdone', slug: 'slackdone', tagline: 'A single Kanban across Slack workspaces', month: 2 },
  { name: 'Venn', slug: 'venn', tagline: 'Group recommendations for YouTube videos', month: 2 },
  { name: 'Life OS', slug: 'life-os', tagline: 'A second brain out of markdown files', month: 3 },
  { name: 'Sumi', slug: 'sumi', tagline: 'The fastest way to commit your thoughts', month: 3 },
  { name: 'Recall', slug: 'recall', tagline: 'A daily reflection app to fill any gaps', month: 3 },
  { name: 'Patina', slug: 'patina', tagline: 'A private AI sidekick for everything on your plate', month: 4 },
  { name: 'Loupe', slug: 'loupe', tagline: 'An iPhone app for watch collectors', month: 6 },
  { name: 'Fieldtone', slug: 'fieldtone', tagline: 'A sound for every place and time', month: 7 },
  { name: 'Openfeed', slug: 'openfeed', tagline: 'A curated ring of personal photo sites', month: 7 },
  { name: 'GV-1', slug: 'gv-1', tagline: 'A kinetic instrument', month: 7 },
  { name: 'Craftdeck', slug: 'craftdeck', tagline: 'Heroes of Product Design', month: 7 },
  { name: 'Conga', slug: 'conga', tagline: 'A video gift from your loved ones', month: 8 },
  { name: 'Campground', slug: 'campground', tagline: 'A team feed where feedback stays attached to the work', month: 10 },
  { name: 'Dilly', slug: 'dilly', tagline: 'Pickleball fighters', month: 11 },
]

/** Playground projects from the ten years before 2026 (2016–2025). */
export const earlierPlaygroundCount = 11
