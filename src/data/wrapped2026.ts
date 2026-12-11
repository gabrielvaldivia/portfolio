// Public numbers for the unlisted /2026 year-in-review page.
// The portfolio repository is public: keep revenue, client shares, rates,
// lead names and personal moments out of this file.

export const wrappedSource = {
  github: 'GitHub, 36 repositories, commits I authored from January 1 to December 10, 2026, in local time. Excludes one batch of automated illustration imports.',
  playground: 'The playground at gabrielvaldivia.com/playground, December 10, 2026.',
  practice: 'My calendar, email, project tracker and GitHub, January 1 to December 10, 2026.',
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

/** Commits by month, January first, through December 10. */
export const commitMonths = [78, 390, 333, 838, 573, 143, 434, 926, 1118, 787, 216, 47]

/** Business numbers as counts and shares only: no money. */
export const practice = {
  leads: { total: 35, won: 9, wonThroughPeopleIKnow: 8 },
  clients: { billed: 11, billedLastYear: 13, newClients: 7, topFourWeeksShare: 84, topFourWeeksShareLastYear: 64 },
  meetings: { hours: 165, hoursLastYear: 219, averageMinutes: 38, averageMinutesLastYear: 50, organizations: 51, newOrganizations: 44 },
  email: { people: 221, peopleLastYear: 198, organizations: 125, weekendShare: 20, weekendShareLastYear: 12, peakHour: '4pm', peakHourLastYear: '11am' },
  residents: { led: 5, engagements: 11, ledLastYear: 4, engagementsLastYear: 13, offered: 12, offeredWon: 3, offeredLastYear: 9, offeredWonLastYear: 1 },
  sideProjects: { total: 24, playground: 19 },
  essays: { total: 14, lastYear: 7, lastTwelveWeeks: 10 },
}

export type WrappedEssay = { title: string; slug: string; date: string }

/** Essays published in 2026, oldest first. */
export const essays: WrappedEssay[] = [
  { title: 'Software is an instrument', slug: 'software-is-an-instrument', date: '2026-02-22' },
  { title: 'A quilt for generations', slug: 'a-quilt-for-generations', date: '2026-02-26' },
  { title: 'I built a second brain out of markdown files', slug: 'i-built-a-second-brain-out-of-markdown-files', date: '2026-03-11' },
  { title: 'The new cost of creation', slug: 'the-new-cost-of-creation', date: '2026-08-11' },
  { title: 'Measure the outcome', slug: 'measure-the-outcome', date: '2026-09-17' },
  { title: 'Building an independent design practice', slug: 'building-an-independent-design-practice', date: '2026-09-18' },
  { title: 'The rhythm of fractional work', slug: 'the-rhythm-of-fractional-work', date: '2026-09-21' },
  { title: 'Moving goalposts', slug: 'moving-goalposts', date: '2026-09-22' },
  { title: 'Craft versus quality', slug: 'craft-versus-quality', date: '2026-10-02' },
  { title: 'Influence without authority', slug: 'influence-without-authority', date: '2026-10-07' },
  { title: 'Everyone is starting over', slug: 'everybody-is-starting-over', date: '2026-10-20' },
  { title: 'Urgency is a skill', slug: 'urgency-is-a-skill', date: '2026-11-08' },
  { title: 'The discipline of deletion', slug: 'the-discipline-of-deletion', date: '2026-12-01' },
  { title: 'Iteration vs variation', slug: 'iteration-vs-variation', date: '2026-12-09' },
]

/** The first essay of the late-year run: 10 of the 14 came from here on. */
export const essayBurstStart = '2026-09-17'

/** Essays that carry the year's main theme, in the order the outline names them. */
export const themeEssaySlugs = ['craft-versus-quality', 'the-discipline-of-deletion', 'iteration-vs-variation', 'everybody-is-starting-over']

export const talks = [
  { date: 'Feb 17', name: 'Tokyo Design Forum', detail: 'Building with Intent in the Age of AI' },
  { date: 'Mar 19', name: 'Design×AI Demo Night', detail: 'A live demo' },
  { date: 'Jul 15', name: 'Ambrook', detail: 'Beautiful Constraints, on designing Dex' },
  { date: 'Oct 22', name: 'Digital NEST', detail: 'A fireside chat' },
]

export type WrappedQuarter = { label: string; months: string; items: { date: string; text: string }[] }

/** Work and launches only: personal moments stay off the page. */
export const quarters: WrappedQuarter[] = [
  {
    label: 'Q1',
    months: 'January to March',
    items: [
      { date: 'Jan 3', text: 'Big Year, the first project of the year' },
      { date: 'Feb 17', text: 'Spoke at the Tokyo Design Forum' },
      { date: 'Feb 22', text: 'Published Software is an instrument' },
      { date: 'Mar 4', text: 'Built Life OS in a single day' },
      { date: 'Mar 19', text: 'Demoed at Design×AI Demo Night' },
      { date: 'Mar 24', text: 'Moved this site off Framer in six days' },
    ],
  },
  {
    label: 'Q2',
    months: 'April to June',
    items: [
      { date: 'Apr 1', text: 'Open-sourced the Life OS Mac app' },
      { date: 'Apr 8', text: 'Started Patina' },
      { date: 'Apr–May', text: '83 Patina releases in two months' },
      { date: 'May 21', text: 'Launched Patina to the public' },
      { date: 'Jun 2', text: 'Patina for iPhone went into beta' },
      { date: 'Jun 24', text: 'Started Loupe, an app for watch collectors' },
    ],
  },
  {
    label: 'Q3',
    months: 'July to September',
    items: [
      { date: 'Jul 6', text: 'Fieldtone, built in two days' },
      { date: 'Jul 15', text: 'Talked about designing Dex at Ambrook' },
      { date: 'Jul 20', text: 'Openfeed, a ring of personal photo sites' },
      { date: 'Jul 29', text: 'Started working with Kale' },
      { date: 'Aug 7', text: 'Craftdeck, with 500+ designer cards' },
      { date: 'Sep 5', text: 'A new homepage, Notes and a newsletter' },
      { date: 'Sep 17', text: 'Started a run of 10 essays in 12 weeks' },
    ],
  },
  {
    label: 'Q4',
    months: 'October to December',
    items: [
      { date: 'Oct 11', text: 'Campground on web, Mac and iOS in two days' },
      { date: 'Oct 17', text: 'Dex named one of TIME’s Best Inventions' },
      { date: 'Oct 20', text: 'Kale v1.0 shipped' },
      { date: 'Oct 22', text: 'A fireside chat at Digital NEST' },
      { date: 'Nov 16', text: 'Dilly, pickleball fighters' },
      { date: 'Nov 18', text: 'Launched Conga' },
      { date: 'Dec 9', text: 'Essay 14: Iteration vs variation' },
    ],
  },
]
