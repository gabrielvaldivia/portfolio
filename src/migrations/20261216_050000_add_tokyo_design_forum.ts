import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

// Adds Tokyo Design Forum 2026 to the About page's talks, which /talks lists. No schema change.

type Talk = { id?: string | null; event?: string | null; location?: string | null; year?: string | null; url?: string | null; [key: string]: unknown }
export type Section = { blockType: string; talks?: Talk[] | null; [key: string]: unknown }

const TALK: Talk = { event: 'Tokyo Design Forum', location: 'Tokyo, JP', year: '2026', url: 'https://www.tokyodesignforum.com/2026' }

const isTalk = (talk: Talk) => talk.event === TALK.event && talk.year === TALK.year

const changeTalks = (sections: Section[], change: (talks: Talk[]) => Talk[]) => sections.map((section) => (
  section.blockType === 'aboutTalksSection' ? { ...section, talks: change(section.talks || []) } : section
))

export const addTalk = (sections: Section[]) => changeTalks(sections, (talks) => (talks.some(isTalk) ? talks : [TALK, ...talks]))
export const removeTalk = (sections: Section[]) => changeTalks(sections, (talks) => talks.filter((talk) => !isTalk(talk)))

async function updateAbout({ payload, req }: MigrateUpArgs | MigrateDownArgs, change: (sections: Section[]) => Section[]) {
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
  await updateAbout(args, addTalk)
}

export async function down(args: MigrateDownArgs): Promise<void> {
  await updateAbout(args, removeTalk)
}
