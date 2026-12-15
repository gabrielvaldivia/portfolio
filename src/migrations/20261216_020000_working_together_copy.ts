import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

// Rewrites the Working together copy around what a client gets, out of the first
// person. Each text, and each list as a whole, changes only while it is still the
// one below. No schema change.

type Edit = { column: string; before: string; after: string }
type ItemList = { table: string; before: string[]; after: string[] }

export const WORKING_TOGETHER_EDITS: Edit[] = [
  {
    column: 'introduction',
    before: 'Two engagement models, each shaped for a different kind of 0–1 challenge. The details below outline how each engagement is structured.',
    after: 'Two engagement models, each shaped for a different kind of 0–1 challenge. Here’s what you get with each.',
  },
  {
    column: 'design_partner_summary',
    before: 'Work directly with me as a thought partner to shape your product, brand, and user experience, with close collaboration from day one.',
    after: 'Product direction, brand, and user experience, shaped in close collaboration with your team from day one.',
  },
  {
    column: 'design_partner_description',
    before: 'I bring years of 0–1 product experience to help founders shape the product, its brand, and user experience from the ground up. Best for early-stage teams facing consequential decisions who want a close, ongoing creative partnership.',
    after: 'Years of 0–1 product experience applied to your product, its brand, and its user experience from the ground up. Best for early-stage teams facing consequential decisions who want a close, ongoing creative partnership.',
  },
  {
    column: 'designer_in_residence_summary',
    before: 'A designer from my team embeds with yours to own execution, with design direction and hands-on guidance from me.',
    after: 'Your design backlog carried through execution, with design direction and feedback included.',
  },
  {
    column: 'designer_in_residence_description',
    before: 'A designer from my team takes on your design backlog and carries it through execution. Every designer has been trained by me in the intricacies of 0–1 work and consistently meets my quality bar. There’s less definition work in this model and more focused, independent delivery.',
    after: 'Focused, independent delivery for work that’s already mostly defined. Your design backlog keeps moving through execution, held to a consistent quality bar.',
  },
]

export const WORKING_TOGETHER_LISTS: ItemList[] = [
  {
    table: 'working_together_design_partner_steps',
    before: [
      'I embed with your team and we collaborate to define goals and deliverables each week. No scope is too large.',
      'Available for design check-ins twice a week (typically Tuesdays and Thursdays.) Heads-down design time with async updates (Loom, slack threads, etc) the rest of the week',
      'Once we reach product market fit (typically after 9–12 months) I help hire and onboard your in-house design team.',
    ],
    after: [
      'Goals and deliverables defined with your team each week. No scope is too large.',
      'Design check-ins twice a week, typically Tuesdays and Thursdays. Heads-down design time the rest of the week, with async updates in Loom and Slack.',
      'Help hiring and onboarding your in-house design team once you reach product-market fit, typically after 9–12 months.',
    ],
  },
  {
    table: 'working_together_designer_in_residence_steps',
    before: [
      'The Designer in Residence embeds with your team by joining your Slack and attending weekly meetings.',
      'I act as a design manager—providing direction, feedback, and coaching throughout the week.',
      'The Designer in Residence hosts design reviews once or twice a week to share progress and align on the next priorities.',
    ],
    after: [
      'Design embedded with your team, in your Slack and at your weekly meetings.',
      'Design direction and feedback on the work throughout the week.',
      'Design reviews once or twice a week to share progress and align on the next priorities.',
    ],
  },
]

async function apply({ db }: MigrateUpArgs | MigrateDownArgs, from: 'before' | 'after', to: 'before' | 'after') {
  for (const edit of WORKING_TOGETHER_EDITS) {
    const column = sql.identifier(edit.column)
    await db.execute(sql`UPDATE "working_together" SET ${column} = ${edit[to]} WHERE ${column} = ${edit[from]}`)
  }

  for (const list of WORKING_TOGETHER_LISTS) {
    const table = sql.identifier(list.table)
    const { rows } = await db.execute(sql`SELECT "id", "text" FROM ${table} ORDER BY "_order"`)
    if (JSON.stringify(rows.map((row) => row.text)) !== JSON.stringify(list[from])) continue
    for (const [index, row] of rows.entries()) {
      await db.execute(sql`UPDATE ${table} SET "text" = ${list[to][index]} WHERE "id" = ${row.id}`)
    }
  }
}

export async function up(args: MigrateUpArgs): Promise<void> {
  await apply(args, 'before', 'after')
}

export async function down(args: MigrateDownArgs): Promise<void> {
  await apply(args, 'after', 'before')
}
