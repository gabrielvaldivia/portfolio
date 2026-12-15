import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

// Adds the talks and interviews gabrielvaldivia.com's About page listed in 2022 and no
// longer does, and where each talk was. Entries already there keep their text. Interviews
// whose sites are gone link to archived copies. No schema change.

type Entry = { id?: string | null; title?: string | null; event?: string | null; location?: string | null; year?: string | null; duration?: string | null; url?: string | null; [key: string]: unknown }
export type Section = { blockType: string; talks?: Entry[] | null; interviews?: Entry[] | null; [key: string]: unknown }
type Args = MigrateUpArgs | MigrateDownArgs

/** Where the talks already listed were, by event. */
const LOCATIONS: Record<string, string> = {
  Config: 'San Francisco, CA',
  'Front Conference': 'Salt Lake City, UT',
  'Design Driven': 'New York, NY',
  'JAM Conf': 'London, UK',
  'Gasparilla Interactive': 'Tampa, FL',
}

const TALKS: Entry[] = [
  { event: 'UXU APAC', location: 'Sydney, AU', year: '2019' },
  { event: 'Awwwards Conference', location: 'New York, NY', year: '2019' },
  { event: 'Epicurrence Summer Revival', location: 'Yosemite, CA', year: '2018', url: 'https://www.instagram.com/p/BnMxxGnhBDaYkrRx7RqoL-x0I0UwgyP19DkYF40/' },
  { event: 'Re:publica', location: 'Berlin, DE', year: '2018' },
  { title: 'Designing Beyond The Screen', event: 'MirrorConf', location: 'Braga, PT', year: '2017', url: 'https://www.youtube.com/watch?v=-WUpmUb4O1s' },
  { event: 'UX World', location: 'Seoul, KR', year: '2017' },
  { event: 'Vectors Conference', location: 'San Francisco, CA', year: '2017', url: 'https://www.youtube.com/watch?v=ztD-nKsCGPI' },
  { event: 'Valiocon', location: 'San Diego, CA', year: '2017', url: 'https://www.youtube.com/watch?v=24x04AvvXGM' },
]

const INTERVIEWS: Entry[] = [
  { title: 'Reflexiones de Diversidad y Liderazgo', event: 'Design Stories', year: '2020', url: 'https://open.spotify.com/episode/5mRTuwqJlScV0mllfrMvwH' },
  { title: 'Using a Growth Mindset to Advance in Your Career', event: 'The Grit', year: '2020', url: 'https://web.archive.org/web/20221225221352/https://avocode.com/blog/gabriel-valdivia-director-of-design-cnn' },
  { title: 'Remote VR Impact & Community Design', event: 'Digital Nomates', year: '2018', url: 'https://web.archive.org/web/20221209153834/https://blubrry.com/digital_nomates/37212369/lead-designer-at-jigsaw-gabriel-valdivia-shares-remote-vr-impact-community-design/' },
  { title: 'Designing for Change', event: 'Phase Magazine', year: '2017', url: 'https://web.archive.org/web/20210414082715/https://phase.com/magazine/gabriel-valdivia-designing-for-change/' },
  { title: 'Realidad Virtual y Diversidad', event: 'Diseño Cha Cha Chá', year: '2017', duration: '31 min', url: 'https://soundcloud.com/disenochachacha/diseno-de-realidad-virtual-y-diversidad-con-gabriel-valdivia' },
  { title: 'Interview with Gabriel Valdivia', event: 'Five to Inspire', year: '2017', url: 'https://medium.com/five-to-inspire/interview-with-gabriel-valdivia-340d439e0b32' },
  { title: '64 People You Should Know in Design', event: 'Tradecraft', year: '2016', url: 'https://medium.com/tradecraft-traction/64-people-you-should-know-in-design-f28cf3c2cfaa' },
  { title: 'Squeeze in Some Meat with Your Candy', event: 'Design Details', year: '2015', url: 'https://designdetails.fm/episodes/f194f517' },
]

const same = (a: Entry, b: Entry) => a.event === b.event && a.year === b.year
const newestFirst = (entries: Entry[]) => [...entries].sort((a, b) => (b.year || '').localeCompare(a.year || ''))
const merge = (entries: Entry[], added: Entry[]) => (
  newestFirst([...entries, ...added.filter((entry) => !entries.some((existing) => same(existing, entry)))])
)
const without = (entries: Entry[], added: Entry[]) => entries.filter((entry) => !added.some((other) => same(other, entry)))

export function addEntries(sections: Section[]): Section[] {
  return sections.map((section) => {
    if (section.blockType === 'aboutTalksSection') {
      const talks = (section.talks || []).map((talk) => ({ ...talk, location: talk.location || LOCATIONS[talk.event || ''] || null }))
      return { ...section, talks: merge(talks, TALKS) }
    }
    if (section.blockType === 'aboutInterviewsSection') return { ...section, interviews: merge(section.interviews || [], INTERVIEWS) }
    return section
  })
}

export function removeEntries(sections: Section[]): Section[] {
  return sections.map((section) => {
    if (section.blockType === 'aboutTalksSection') {
      return { ...section, talks: without(section.talks || [], TALKS).map((talk) => ({ ...talk, location: null })) }
    }
    if (section.blockType === 'aboutInterviewsSection') return { ...section, interviews: without(section.interviews || [], INTERVIEWS) }
    return section
  })
}

async function updateAbout({ payload, req }: Args, change: (sections: Section[]) => Section[]) {
  const about = (await payload.find({
    collection: 'pages', where: { slug: { equals: 'about' } }, depth: 0, limit: 1, overrideAccess: true, req,
  })).docs[0] as unknown as { id: number; aboutSections?: Section[] | null } | undefined
  if (!about?.aboutSections) return
  await payload.update({
    collection: 'pages',
    id: about.id,
    data: { aboutSections: change(about.aboutSections) } as never,
    depth: 0,
    overrideAccess: true,
    req,
  })
}

export async function up(args: MigrateUpArgs): Promise<void> {
  await updateAbout(args, addEntries)
}

export async function down(args: MigrateDownArgs): Promise<void> {
  await updateAbout(args, removeEntries)
}
