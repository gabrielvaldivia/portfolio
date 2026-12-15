import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

// Runs before 20261215_240000, whose Pages update needs this table. Adds the Latest Talks & Interviews block to Pages and places it after Playground
// on the gabrielvaldivia.com Home.

type Section = { blockType: string; [key: string]: unknown }
type Args = MigrateUpArgs | MigrateDownArgs

async function findHome({ payload, req }: Args) {
  const home = (await payload.find({
    collection: 'pages', where: { slug: { equals: 'home' } }, depth: 0, limit: 1, overrideAccess: true, req,
  })).docs[0] as unknown as { id: number; sections?: Section[] | null } | undefined
  return home ? { id: home.id, sections: home.sections || [] } : null
}

async function saveHome({ payload, req }: Args, id: number, sections: Section[]) {
  await payload.update({ collection: 'pages', id, data: { sections } as never, depth: 0, overrideAccess: true, req })
}

export async function up(args: MigrateUpArgs): Promise<void> {
  await args.db.execute(sql`
    CREATE TABLE public.pages_blocks_latest_talks (
        _order integer NOT NULL,
        _parent_id integer NOT NULL,
        _path text NOT NULL,
        id character varying NOT NULL,
        title character varying DEFAULT 'Talks & interviews'::character varying,
        block_name character varying
    );
    ALTER TABLE ONLY public.pages_blocks_latest_talks
        ADD CONSTRAINT pages_blocks_latest_talks_pkey PRIMARY KEY (id);
    ALTER TABLE ONLY public.pages_blocks_latest_talks
        ADD CONSTRAINT pages_blocks_latest_talks_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.pages(id) ON DELETE CASCADE;
    CREATE INDEX pages_blocks_latest_talks_order_idx ON public.pages_blocks_latest_talks USING btree (_order);
    CREATE INDEX pages_blocks_latest_talks_parent_id_idx ON public.pages_blocks_latest_talks USING btree (_parent_id);
    CREATE INDEX pages_blocks_latest_talks_path_idx ON public.pages_blocks_latest_talks USING btree (_path);
    ALTER TABLE public.pages_blocks_latest_talks ENABLE ROW LEVEL SECURITY;
  `)

  const home = await findHome(args)
  if (!home || home.sections.some((section) => section.blockType === 'latestTalks')) return
  const after = home.sections.findIndex((section) => section.blockType === 'latestPlayground')
  if (after < 0) return
  const sections = [...home.sections]
  sections.splice(after + 1, 0, { blockType: 'latestTalks', title: 'Talks & interviews' })
  await saveHome(args, home.id, sections)
}

export async function down(args: MigrateDownArgs): Promise<void> {
  const home = await findHome(args)
  if (home?.sections.some((section) => section.blockType === 'latestTalks')) {
    await saveHome(args, home.id, home.sections.filter((section) => section.blockType !== 'latestTalks'))
  }
  await args.db.execute(sql`DROP TABLE public.pages_blocks_latest_talks CASCADE;`)
}
