import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

// Drops two sentences from the gabrielvaldivia.com About bio, and shortens a talk's
// title, an interview's title and Campground's Playground description. Each changes
// only while it is still the text below. No schema change.

type Node = { text?: unknown; children?: Node[]; [key: string]: unknown }
type Entry = { title?: string | null; [key: string]: unknown }
export type Section = { blockType: string; bio?: { root: Node }; talks?: Entry[] | null; interviews?: Entry[] | null; [key: string]: unknown }
type Args = MigrateUpArgs | MigrateDownArgs

const TITLES = [
  { before: 'Private By Default: Ethically Personalized Digital Products', after: 'Ethically Personalized Digital Products' },
  { before: 'Episode 47 — Filling the Design Void', after: 'Filling the Design Void' },
]

const CAMPGROUND = { before: 'A team feed where feedback stays attached to the work', after: 'A campfire for team feedback' }

const BIO = [
  {
    before: 'he is named on eight patents along the way. He is drawn to products whose benefit is easy to explain to a neighbor.',
    after: 'he is named on eight patents along the way.',
  },
  {
    before: 'He was born in Fomento, Cuba, studied graphic design in Costa Rica, and landed his first West Coast interview by giving himself a California phone number. He still can’t stop building ',
    after: 'He still can’t stop building ',
  },
]

/** Swaps the end of every text node that matches, leaving links and formatting alone. */
function swapBioText<T extends Node>(node: T, edits: { from: string; to: string }[]): T {
  const { text } = node
  const edit = typeof text === 'string' ? edits.find(({ from }) => text.endsWith(from)) : undefined
  return {
    ...node,
    ...(edit ? { text: (text as string).slice(0, -edit.from.length) + edit.to } : {}),
    ...(node.children ? { children: node.children.map((child) => swapBioText(child, edits)) } : {}),
  }
}

function editSections(sections: Section[], from: 'before' | 'after', to: 'before' | 'after') {
  const bioEdits = BIO.map((edit) => ({ from: edit[from], to: edit[to] }))
  const retitle = (entries: Entry[]) => entries.map((entry) => {
    const edit = TITLES.find((title) => title[from] === entry.title)
    return edit ? { ...entry, title: edit[to] } : entry
  })
  return sections.map((section) => {
    if (section.blockType === 'aboutBioSection' && section.bio) {
      return { ...section, bio: { ...section.bio, root: swapBioText(section.bio.root, bioEdits) } }
    }
    if (section.blockType === 'aboutTalksSection' && section.talks) return { ...section, talks: retitle(section.talks) }
    if (section.blockType === 'aboutInterviewsSection' && section.interviews) return { ...section, interviews: retitle(section.interviews) }
    return section
  })
}

export const trimAbout = (sections: Section[]) => editSections(sections, 'before', 'after')
export const restoreAbout = (sections: Section[]) => editSections(sections, 'after', 'before')

async function updateAbout({ payload, req }: Args, change: (sections: Section[]) => Section[]) {
  const about = (await payload.find({
    collection: 'pages', where: { slug: { equals: 'about' } }, depth: 0, limit: 1, overrideAccess: true, req,
  })).docs[0] as unknown as { id: number; aboutSections?: Section[] | null } | undefined
  if (!about?.aboutSections) return
  const aboutSections = change(about.aboutSections)
  if (JSON.stringify(aboutSections) === JSON.stringify(about.aboutSections)) return
  await payload.update({
    collection: 'pages',
    id: about.id,
    data: { aboutSections } as never,
    depth: 0,
    overrideAccess: true,
    req,
  })
}

async function updateCampground({ payload, req }: Args, from: string, to: string) {
  await payload.update({
    collection: 'side-projects',
    where: { slug: { equals: 'campground' }, description: { equals: from } },
    data: { description: to },
    depth: 0,
    overrideAccess: true,
    req,
  })
}

export async function up(args: MigrateUpArgs): Promise<void> {
  await updateAbout(args, trimAbout)
  await updateCampground(args, CAMPGROUND.before, CAMPGROUND.after)
}

export async function down(args: MigrateDownArgs): Promise<void> {
  await updateAbout(args, restoreAbout)
  await updateCampground(args, CAMPGROUND.after, CAMPGROUND.before)
}
