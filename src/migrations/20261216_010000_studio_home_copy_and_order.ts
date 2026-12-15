import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

// Changes the valdivia.works Home headline, only while it is still the text below,
// moves the Work marquee from just before Contact to just after it, and puts back
// the section about Gabriel that 20261215_220000_simplify_personal_home dropped.
// It is now titled Info, sits between the carousel and Approach, and has the new
// text below. No schema change.

const BEFORE = 'Fractional Head of Design\nfor early-stage startups'
const AFTER = 'Fractional design\nfor early-stage startups'

const text = (value: string) => ({ mode: 'normal', text: value, type: 'text', style: '', detail: 0, format: 0, version: 1 })
const link = (label: string, url: string) => ({
  type: 'link', format: '', indent: 0, version: 3, direction: 'ltr',
  fields: { url, newTab: false, linkType: 'custom' },
  children: [text(label)],
})
const paragraph = (...children: (ReturnType<typeof text> | ReturnType<typeof link>)[]) => ({
  type: 'paragraph', format: '', indent: 0, version: 1, direction: 'ltr', textStyle: '', textFormat: 0, children,
})

export const HOME_INFO_TEXT = {
  root: {
    type: 'root', format: '', indent: 0, version: 1, direction: 'ltr',
    children: [
      paragraph(
        text('Valdivia Works is the design practice of '),
        link('Gabriel Valdivia', 'https://www.gabrielvaldivia.com'),
        text(', where he helps early-stage teams turn ambitious ideas into products people love. The work draws on two decades of designing alongside founders and their teams.'),
      ),
      paragraph(text('He has been a founding designer, manager, director, and principal. As a fractional design partner, he now does all of that for early-stage startups: sharpening the idea, shaping the product and brand, and staying on until they find product-market fit.')),
    ],
  },
}

const HERO = 'studio_home_blocks_hero'
const INFO = 'studio_home_blocks_about_section'
const MARQUEE = 'studio_home_blocks_marquee_section'
const CONTACT = 'studio_home_blocks_social_links'
/** Every kind of Home section; together their rows share one order. */
export const HOME_SECTION_TABLES = [
  HERO, INFO, MARQUEE, CONTACT,
  'studio_home_blocks_h_scroll', 'studio_home_blocks_pill_grid', 'studio_home_blocks_numbered_grid', 'studio_home_blocks_callout',
]
const INFO_ID = '6b80c3f2a41d5e9077b6c214'

type Args = MigrateUpArgs | MigrateDownArgs

const replaceHeadline = ({ db }: Args, from: string, to: string) => (
  db.execute(sql`UPDATE ${sql.identifier(HERO)} SET "heading" = ${to} WHERE "heading" = ${from}`)
)

/** Swaps the two sections while the first comes directly before the second. */
async function swapOrder({ db }: Args, first: string, second: string) {
  const { rows } = await db.execute(sql`
    SELECT a."id" AS "first", b."id" AS "second", a."_order" AS "order"
    FROM ${sql.identifier(first)} a
    JOIN ${sql.identifier(second)} b ON b."_parent_id" = a."_parent_id" AND b."_path" = a."_path" AND b."_order" = a."_order" + 1
  `)
  for (const row of rows) {
    await db.execute(sql`UPDATE ${sql.identifier(first)} SET "_order" = ${Number(row.order) + 1} WHERE "id" = ${row.first}`)
    await db.execute(sql`UPDATE ${sql.identifier(second)} SET "_order" = ${Number(row.order)} WHERE "id" = ${row.second}`)
  }
}

async function shiftSectionsAfter({ db }: Args, order: number, by: 1 | -1) {
  for (const table of HOME_SECTION_TABLES) {
    await db.execute(sql`UPDATE ${sql.identifier(table)} SET "_order" = "_order" + ${sql.raw(String(by))} WHERE "_order" > ${order}`)
  }
}

/** Skipped when Home already has the section. Its portraits are the ones on the About Bio. */
async function addInfo(args: Args) {
  const { db } = args
  const { rows: [hero] } = await db.execute(sql`
    SELECT "id", "_order" AS "order" FROM ${sql.identifier(HERO)}
    WHERE NOT EXISTS (SELECT 1 FROM ${sql.identifier(INFO)}) ORDER BY "_order" LIMIT 1
  `)
  if (!hero) return
  await shiftSectionsAfter(args, Number(hero.order), 1)
  await db.execute(sql`
    INSERT INTO ${sql.identifier(INFO)} ("_order", "_parent_id", "_path", "id", "text", "image_id", "image_dark_id", "block_name")
    SELECT hero."_order" + 1, hero."_parent_id", hero."_path", ${INFO_ID}, ${JSON.stringify(HOME_INFO_TEXT)}::jsonb, bio."portrait_id", bio."portrait_dark_id", 'Info'
    FROM ${sql.identifier(HERO)} hero LEFT JOIN "studio_about_blocks_about_bio_section" bio ON true
    WHERE hero."id" = ${hero.id}
    ORDER BY bio."_order" LIMIT 1
  `)
}

async function removeInfo(args: Args) {
  const { rows: [removed] } = await args.db.execute(sql`DELETE FROM ${sql.identifier(INFO)} WHERE "id" = ${INFO_ID} RETURNING "_order" AS "order"`)
  if (removed) await shiftSectionsAfter(args, Number(removed.order), -1)
}

export async function up(args: MigrateUpArgs): Promise<void> {
  await replaceHeadline(args, BEFORE, AFTER)
  await swapOrder(args, MARQUEE, CONTACT)
  await addInfo(args)
}

export async function down(args: MigrateDownArgs): Promise<void> {
  await removeInfo(args)
  await swapOrder(args, CONTACT, MARQUEE)
  await replaceHeadline(args, AFTER, BEFORE)
}
