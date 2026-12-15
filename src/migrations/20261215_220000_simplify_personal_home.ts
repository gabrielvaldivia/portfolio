import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'
import type { PayloadRequest } from 'payload'

// gabrielvaldivia.com Home becomes a short intro and the newest Notes and
// Playground projects; valdivia.works keeps the current Home, without its About
// section. Adds the Intro, Latest Notes and Latest Playground home blocks, and
// portraits on the About page's Bio (they lived on the Home About section).
// Then moves the content: Valdivia Works Home gets the current Home sections
// except About and Chat Knowledge, the About Bio gets the Home About
// portraits, and gabrielvaldivia.com Home keeps only Chat Knowledge after its
// new sections. The schema part was generated from Payload's schema push.

type Section = { blockType: string; [key: string]: unknown }
type Page = { id: number | string; sections?: Section[] | null; aboutSections?: Section[] | null }
type Payload = MigrateUpArgs['payload']

/** Chat Knowledge feeds gabrielvaldivia.com's chat; it stays with that Home. */
const PERSONAL_ONLY = new Set(['accordion'])
/** valdivia.works drops the Home About section; the About page keeps its portraits. */
const DROPPED_FROM_STUDIO = new Set(['aboutSection'])

function text(value: string) {
  return { mode: 'normal', text: value, type: 'text', style: '', detail: 0, format: 0, version: 1 }
}

/** A first draft; the text is edited in the admin. */
const INTRO_TEXT = {
  root: {
    type: 'root',
    format: '',
    indent: 0,
    version: 1,
    direction: 'ltr',
    children: [{
      type: 'paragraph',
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      textStyle: '',
      textFormat: 0,
      children: [
        text('I\u2019m Gabriel, a designer with two decades of experience building products. These days I help early-stage startups through '),
        {
          type: 'link',
          fields: { url: 'https://valdivia.works', newTab: false, linkType: 'custom' },
          format: '',
          indent: 0,
          version: 3,
          direction: 'ltr',
          children: [text('Valdivia Works')],
        },
        text('.'),
      ],
    }],
  },
}

async function findPage(payload: Payload, req: PayloadRequest, slug: string) {
  const result = await payload.find({
    collection: 'pages',
    where: { slug: { equals: slug } },
    depth: 0,
    limit: 1,
    overrideAccess: true,
    req,
  })
  return (result.docs[0] as unknown as Page | undefined) || null
}

async function getStudioHomeSections(payload: Payload, req: PayloadRequest) {
  const studioHome = await payload.findGlobal({ slug: 'valdivia-works-home', depth: 0, overrideAccess: true, req })
  return ((studioHome as { sections?: Section[] | null }).sections || []) as Section[]
}

async function setStudioHomeSections(payload: Payload, req: PayloadRequest, sections: Section[]) {
  await payload.updateGlobal({
    slug: 'valdivia-works-home',
    data: { sections } as never,
    depth: 0,
    overrideAccess: true,
    req,
  })
}

async function setPageField(payload: Payload, req: PayloadRequest, id: Page['id'], data: Record<string, unknown>) {
  await payload.update({ collection: 'pages', id, data: data as never, depth: 0, overrideAccess: true, req })
}

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TABLE public.pages_blocks_intro (
        _order integer NOT NULL,
        _parent_id integer NOT NULL,
        _path text NOT NULL,
        id character varying NOT NULL,
        text jsonb,
        block_name character varying
    );

    CREATE TABLE public.pages_blocks_latest_notes (
        _order integer NOT NULL,
        _parent_id integer NOT NULL,
        _path text NOT NULL,
        id character varying NOT NULL,
        title character varying DEFAULT 'Notes'::character varying,
        block_name character varying
    );

    CREATE TABLE public.pages_blocks_latest_playground (
        _order integer NOT NULL,
        _parent_id integer NOT NULL,
        _path text NOT NULL,
        id character varying NOT NULL,
        title character varying DEFAULT 'Playground'::character varying,
        block_name character varying
    );

    ALTER TABLE public.pages_blocks_about_bio_section ADD COLUMN portrait_id integer;

    ALTER TABLE public.pages_blocks_about_bio_section ADD COLUMN portrait_dark_id integer;

    ALTER TABLE public.studio_about_blocks_about_bio_section ADD COLUMN portrait_id integer;

    ALTER TABLE public.studio_about_blocks_about_bio_section ADD COLUMN portrait_dark_id integer;

    ALTER TABLE ONLY public.pages_blocks_intro
        ADD CONSTRAINT pages_blocks_intro_pkey PRIMARY KEY (id);

    ALTER TABLE ONLY public.pages_blocks_latest_notes
        ADD CONSTRAINT pages_blocks_latest_notes_pkey PRIMARY KEY (id);

    ALTER TABLE ONLY public.pages_blocks_latest_playground
        ADD CONSTRAINT pages_blocks_latest_playground_pkey PRIMARY KEY (id);

    ALTER TABLE ONLY public.pages_blocks_about_bio_section
        ADD CONSTRAINT pages_blocks_about_bio_section_portrait_dark_id_media_id_fk FOREIGN KEY (portrait_dark_id) REFERENCES public.media(id) ON DELETE SET NULL;

    ALTER TABLE ONLY public.pages_blocks_about_bio_section
        ADD CONSTRAINT pages_blocks_about_bio_section_portrait_id_media_id_fk FOREIGN KEY (portrait_id) REFERENCES public.media(id) ON DELETE SET NULL;

    ALTER TABLE ONLY public.pages_blocks_intro
        ADD CONSTRAINT pages_blocks_intro_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.pages(id) ON DELETE CASCADE;

    ALTER TABLE ONLY public.pages_blocks_latest_notes
        ADD CONSTRAINT pages_blocks_latest_notes_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.pages(id) ON DELETE CASCADE;

    ALTER TABLE ONLY public.pages_blocks_latest_playground
        ADD CONSTRAINT pages_blocks_latest_playground_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.pages(id) ON DELETE CASCADE;

    ALTER TABLE ONLY public.studio_about_blocks_about_bio_section
        ADD CONSTRAINT studio_about_blocks_about_bio_section_portrait_dark_id_media_id FOREIGN KEY (portrait_dark_id) REFERENCES public.media(id) ON DELETE SET NULL;

    ALTER TABLE ONLY public.studio_about_blocks_about_bio_section
        ADD CONSTRAINT studio_about_blocks_about_bio_section_portrait_id_media_id_fk FOREIGN KEY (portrait_id) REFERENCES public.media(id) ON DELETE SET NULL;

    CREATE INDEX pages_blocks_about_bio_section_portrait_dark_idx ON public.pages_blocks_about_bio_section USING btree (portrait_dark_id);

    CREATE INDEX pages_blocks_about_bio_section_portrait_idx ON public.pages_blocks_about_bio_section USING btree (portrait_id);

    CREATE INDEX pages_blocks_intro_order_idx ON public.pages_blocks_intro USING btree (_order);

    CREATE INDEX pages_blocks_intro_parent_id_idx ON public.pages_blocks_intro USING btree (_parent_id);

    CREATE INDEX pages_blocks_intro_path_idx ON public.pages_blocks_intro USING btree (_path);

    CREATE INDEX pages_blocks_latest_notes_order_idx ON public.pages_blocks_latest_notes USING btree (_order);

    CREATE INDEX pages_blocks_latest_notes_parent_id_idx ON public.pages_blocks_latest_notes USING btree (_parent_id);

    CREATE INDEX pages_blocks_latest_notes_path_idx ON public.pages_blocks_latest_notes USING btree (_path);

    CREATE INDEX pages_blocks_latest_playground_order_idx ON public.pages_blocks_latest_playground USING btree (_order);

    CREATE INDEX pages_blocks_latest_playground_parent_id_idx ON public.pages_blocks_latest_playground USING btree (_parent_id);

    CREATE INDEX pages_blocks_latest_playground_path_idx ON public.pages_blocks_latest_playground USING btree (_path);

    CREATE INDEX studio_about_blocks_about_bio_section_portrait_dark_idx ON public.studio_about_blocks_about_bio_section USING btree (portrait_dark_id);

    CREATE INDEX studio_about_blocks_about_bio_section_portrait_idx ON public.studio_about_blocks_about_bio_section USING btree (portrait_id);

    ALTER TABLE public.pages_blocks_intro ENABLE ROW LEVEL SECURITY;

    ALTER TABLE public.pages_blocks_latest_notes ENABLE ROW LEVEL SECURITY;

    ALTER TABLE public.pages_blocks_latest_playground ENABLE ROW LEVEL SECURITY;
  `)

  const home = await findPage(payload, req, 'home')
  const sections = (home?.sections || []) as Section[]
  // A database without a Home, or one already moved, has nothing to move.
  if (!home || sections.some((section) => section.blockType === 'intro')) return

  if ((await getStudioHomeSections(payload, req)).length) {
    throw new Error('Valdivia Works Home already has sections. Clear them in the admin, or move the Home content by hand, then run the migration again.')
  }

  // valdivia.works keeps the current Home, carousel included, without About.
  await setStudioHomeSections(payload, req, sections.filter((section) => (
    !PERSONAL_ONLY.has(section.blockType) && !DROPPED_FROM_STUDIO.has(section.blockType)
  )))

  // The About page showed the Home About portraits; its Bio holds them now.
  const homeAbout = sections.find((section) => section.blockType === 'aboutSection')
  const about = homeAbout?.image ? await findPage(payload, req, 'about') : null
  const aboutSections = (about?.aboutSections || []) as Section[]
  const bioIndex = aboutSections.findIndex((section) => section.blockType === 'aboutBioSection')
  if (about && bioIndex >= 0 && !aboutSections[bioIndex].portrait) {
    await setPageField(payload, req, about.id, {
      aboutSections: aboutSections.map((section, index) => (
        index === bioIndex
          ? { ...section, portrait: homeAbout?.image ?? null, portraitDark: homeAbout?.imageDark ?? null }
          : section
      )),
    })
  }

  await setPageField(payload, req, home.id, {
    sections: [
      { blockType: 'intro', text: INTRO_TEXT },
      { blockType: 'latestNotes', title: 'Notes' },
      { blockType: 'latestPlayground', title: 'Playground' },
      ...sections.filter((section) => PERSONAL_ONLY.has(section.blockType)),
    ],
  })
}

/** The first paragraphs of a rich text value, for the Home About preview. */
function leadParagraphs(value: unknown, count: number) {
  const root = (value as { root?: { children?: unknown[] } } | null)?.root
  if (!root || !Array.isArray(root.children)) return null
  return { ...value as object, root: { ...root, children: root.children.slice(0, count) } }
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  const home = await findPage(payload, req, 'home')
  const sections = (home?.sections || []) as Section[]

  if (home && sections.some((section) => section.blockType === 'intro')) {
    const studioSections = await getStudioHomeSections(payload, req)
    const about = await findPage(payload, req, 'about')
    const bio = (about?.aboutSections || []).find((section) => section.blockType === 'aboutBioSection')
    // Rebuild the Home About section from the About Bio: its heading, opening paragraphs and portraits.
    const homeAbout: Section[] = bio ? [{
      blockType: 'aboutSection',
      heading: bio.title ?? null,
      text: leadParagraphs(bio.bio, 2),
      image: bio.portrait ?? null,
      imageDark: bio.portraitDark ?? null,
    }] : []
    const personal = sections.filter((section) => PERSONAL_ONLY.has(section.blockType))
    const heroEnd = studioSections.findIndex((section) => section.blockType === 'hero') + 1
    const withAbout = [...studioSections.slice(0, heroEnd), ...homeAbout, ...studioSections.slice(heroEnd)]
    const contactAt = withAbout.findIndex((section) => section.blockType === 'socialLinks')
    const restored = contactAt < 0
      ? [...withAbout, ...personal]
      : [...withAbout.slice(0, contactAt), ...personal, ...withAbout.slice(contactAt)]

    await setPageField(payload, req, home.id, { sections: restored })
    await setStudioHomeSections(payload, req, [])
  }

  await db.execute(sql`
    DROP TABLE public.pages_blocks_latest_playground CASCADE;

    DROP TABLE public.pages_blocks_latest_notes CASCADE;

    DROP TABLE public.pages_blocks_intro CASCADE;

    ALTER TABLE public.pages_blocks_about_bio_section DROP COLUMN portrait_id;

    ALTER TABLE public.pages_blocks_about_bio_section DROP COLUMN portrait_dark_id;

    ALTER TABLE public.studio_about_blocks_about_bio_section DROP COLUMN portrait_id;

    ALTER TABLE public.studio_about_blocks_about_bio_section DROP COLUMN portrait_dark_id;
  `)
}
