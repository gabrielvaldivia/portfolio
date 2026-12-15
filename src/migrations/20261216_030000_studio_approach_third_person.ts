import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

// Puts valdivia.works' Approach in the third person, to match the bio above it.
// Each description changes only while it is still the text below. No schema change.

export const APPROACH_EDITS = [
  {
    before: 'I bring a point of view, challenge assumptions, and sharpen the idea, not just execute it. This helps us skip past attractive wrong turns and make the right calls together.',
    after: 'Gabriel brings a point of view, challenges assumptions, and sharpens the idea, not just executes it. This helps teams skip past attractive wrong turns and make the right calls together.',
  },
  {
    before: 'I work inside your team, joining Slack, meetings, and day-to-day conversations. Years of experience help me get up to speed quickly, focus on what matters, and produce the work your product needs without the full-time footprint.',
    after: 'He works inside your team, joining Slack, meetings, and day-to-day conversations. Years of experience help him get up to speed quickly, focus on what matters, and produce the work your product needs without the full-time footprint.',
  },
  {
    before: 'Nothing is out of scope. One predictable weekly rate gives us the freedom to focus on the work and remain flexible as priorities shift.',
    after: 'Nothing is out of scope. One predictable weekly rate gives everyone the freedom to focus on the work and remain flexible as priorities shift.',
  },
  {
    before: 'We start with a short engagement to make sure we work well together. From there, I stick around for as long as it takes to go from idea to product-market fit, typically 9–18 months.',
    after: 'It starts with a short engagement to make sure the fit is right. From there, he sticks around for as long as it takes to go from idea to product-market fit, typically 9–18 months.',
  },
]

const ITEMS = 'studio_home_blocks_numbered_grid_items'
/** Every description is one paragraph holding one run of text. */
const TEXT_PATH = '{root,children,0,children,0,text}'

async function apply({ db }: MigrateUpArgs | MigrateDownArgs, from: 'before' | 'after', to: 'before' | 'after') {
  for (const edit of APPROACH_EDITS) {
    await db.execute(sql`
      UPDATE ${sql.identifier(ITEMS)}
      SET "text" = jsonb_set("text", ${TEXT_PATH}::text[], to_jsonb(${edit[to]}::text))
      WHERE "text" #>> ${TEXT_PATH}::text[] = ${edit[from]}
    `)
  }
}

export async function up(args: MigrateUpArgs): Promise<void> {
  await apply(args, 'before', 'after')
}

export async function down(args: MigrateDownArgs): Promise<void> {
  await apply(args, 'after', 'before')
}
