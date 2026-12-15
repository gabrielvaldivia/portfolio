import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

// Gives each gabrielvaldivia.com page the content it shows. Home gets the intro it had in a
// block, with the portraits, bio and links it borrowed from About and the Valdivia Works
// Home; Talks, Interviews and Chat become pages. No text changes. The blocks this reads
// stay in the database, and pages that already have content are left alone.

type Args = MigrateUpArgs | MigrateDownArgs
type Row = Record<string, unknown>

const NEW_PAGES = ['talks', 'interviews', 'chat']

async function rows({ db }: Args, query: ReturnType<typeof sql>): Promise<Row[]> {
  return (await db.execute(query)).rows as Row[]
}

async function findPage({ payload, req }: Args, slug: string) {
  return (await payload.find({
    collection: 'pages', where: { slug: { equals: slug } }, depth: 0, limit: 1, overrideAccess: true, req,
  })).docs[0] as unknown as (Row & { id: number }) | undefined
}

async function fillHome(args: Args) {
  const home = await findPage(args, 'home')
  if (!home || home.intro) return

  const [intro] = await rows(args, sql`
    SELECT block.text FROM pages_blocks_intro block JOIN pages page ON page.id = block._parent_id
    WHERE page.slug = 'home' AND block.text IS NOT NULL ORDER BY block._order LIMIT 1`)
  if (!intro) return
  const [bio] = await rows(args, sql`
    SELECT block.bio, block.portrait_id, block.portrait_dark_id
    FROM pages_blocks_about_bio_section block JOIN pages page ON page.id = block._parent_id
    WHERE page.slug = 'about' ORDER BY block._order LIMIT 1`)
  const links = await rows(args, sql`
    SELECT link.platform, link.url
    FROM studio_home_blocks_social_links_links link JOIN studio_home_blocks_social_links block ON block.id = link._parent_id
    ORDER BY block._order, link._order`)

  await args.payload.update({
    collection: 'pages',
    id: home.id,
    data: {
      intro: intro.text,
      bio: bio?.bio ?? null,
      portrait: bio?.portrait_id ?? null,
      portraitDark: bio?.portrait_dark_id ?? null,
      links,
    } as never,
    depth: 0,
    overrideAccess: true,
    req: args.req,
  })
}

async function addPage(args: Args, slug: string, data: Row) {
  if (await findPage(args, slug)) return
  await args.payload.create({
    collection: 'pages',
    data: { slug, status: 'published', type: 'custom', ...data } as never,
    depth: 0,
    overrideAccess: true,
    req: args.req,
  })
}

export async function up(args: MigrateUpArgs): Promise<void> {
  await fillHome(args)

  const talks = await rows(args, sql`
    SELECT talk.event, talk.title, talk.location, talk.year, talk.url, talk.duration, talk.thumbnail_id AS thumbnail
    FROM pages_blocks_about_talks_section_talks talk
    JOIN pages_blocks_about_talks_section block ON block.id = talk._parent_id
    JOIN pages page ON page.id = block._parent_id AND page.slug = 'about'
    ORDER BY block._order, talk._order`)
  if (talks.length) {
    await addPage(args, 'talks', {
      title: 'Talks',
      order: 7,
      talks,
      meta: { title: 'Talks', description: 'Talks by Gabriel Valdivia at Config, Front Conference, JAM Conf and other design events.' },
    })
  }

  const interviews = await rows(args, sql`
    SELECT interview.event, interview.title, interview.year, interview.url, interview.duration, interview.thumbnail_id AS thumbnail
    FROM pages_blocks_about_interviews_section_interviews interview
    JOIN pages_blocks_about_interviews_section block ON block.id = interview._parent_id
    JOIN pages page ON page.id = block._parent_id AND page.slug = 'about'
    ORDER BY block._order, interview._order`)
  if (interviews.length) {
    await addPage(args, 'interviews', {
      title: 'Interviews',
      order: 8,
      interviews,
      meta: { title: 'Interviews', description: 'Interviews with Gabriel Valdivia about fractional design work and designing products from zero to one.' },
    })
  }

  const chatQuestions = await rows(args, sql`
    SELECT item.question, item.answer
    FROM pages_blocks_accordion_items item
    JOIN pages_blocks_accordion block ON block.id = item._parent_id
    JOIN pages page ON page.id = block._parent_id AND page.slug = 'home'
    WHERE item.question IS NOT NULL AND item.answer IS NOT NULL
    ORDER BY block._order, item._order`)
  if (chatQuestions.length) {
    const [instructions] = await rows(args, sql`
      SELECT block.system_prompt_extra FROM pages_blocks_accordion block JOIN pages page ON page.id = block._parent_id
      WHERE page.slug = 'home' AND block.system_prompt_extra IS NOT NULL ORDER BY block._order LIMIT 1`)
    const [background] = await rows(args, sql`
      SELECT bio FROM studio_about_blocks_about_bio_section WHERE bio IS NOT NULL ORDER BY _order LIMIT 1`)
    await addPage(args, 'chat', {
      title: 'Chat',
      // The previous version of the site would add a published page to its menu. Nothing reads this for Chat now.
      status: 'draft',
      order: 9,
      chatQuestions,
      chatInstructions: instructions?.system_prompt_extra ?? null,
      chatBackground: background?.bio ?? null,
    })
  }
}

/** The blocks still hold everything this copied, so the copies can go. */
export async function down(args: MigrateDownArgs): Promise<void> {
  for (const slug of NEW_PAGES) {
    const page = await findPage(args, slug)
    if (page) await args.payload.delete({ collection: 'pages', id: page.id, overrideAccess: true, req: args.req })
  }
  const home = await findPage(args, 'home')
  if (!home) return
  await args.db.execute(sql`
    UPDATE pages SET intro = NULL, bio = NULL, portrait_id = NULL, portrait_dark_id = NULL WHERE id = ${home.id}`)
  await args.db.execute(sql`DELETE FROM pages_links WHERE _parent_id = ${home.id}`)
}
