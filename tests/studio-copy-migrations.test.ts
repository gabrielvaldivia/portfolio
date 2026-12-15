import assert from 'node:assert/strict'
import test from 'node:test'
import { PGlite } from '@electric-sql/pglite'
import { PgDialect } from 'drizzle-orm/pg-core'
import type { SQL } from 'drizzle-orm'
import * as home from '../src/migrations/20261216_010000_studio_home_copy_and_order'
import * as workingTogether from '../src/migrations/20261216_020000_working_together_copy'
import * as approach from '../src/migrations/20261216_030000_studio_approach_third_person'

const { WORKING_TOGETHER_EDITS: edits, WORKING_TOGETHER_LISTS: lists } = workingTogether
const EDITED = 'Edited in the CMS'

function database() {
  const client = new PGlite()
  const execute = (query: SQL) => {
    const { sql, params } = new PgDialect().sqlToQuery(query)
    return client.query(sql, params)
  }
  return { client, args: { db: { execute } } as never }
}

async function workingTogetherDatabase(saved: { introduction: string; firstStep: string }) {
  const { client, args } = database()
  await client.exec(`CREATE TABLE working_together (id int, ${edits.map(({ column }) => `${column} varchar`).join(', ')})`)
  const values = edits.map(({ column, before }) => (column === 'introduction' ? saved.introduction : before))
  await client.query(`INSERT INTO working_together VALUES (1, ${values.map((_, index) => `$${index + 1}`).join(', ')})`, values)
  for (const { table, before } of lists) {
    await client.exec(`CREATE TABLE ${table} (_order int NOT NULL, _parent_id int NOT NULL, id varchar PRIMARY KEY, text varchar)`)
    for (const [index, text] of before.entries()) {
      const value = index === 0 && table === lists[0].table ? saved.firstStep : text
      await client.query(`INSERT INTO ${table} VALUES ($1, 1, $2, $3)`, [index + 1, `step-${index}`, value])
    }
  }
  const read = async () => ({
    section: (await client.query<Record<string, string>>('SELECT * FROM working_together')).rows[0],
    lists: await Promise.all(lists.map(async ({ table }) => (
      (await client.query<{ text: string }>(`SELECT text FROM ${table} WHERE _parent_id = 1 ORDER BY _order`)).rows.map((row) => row.text)
    ))),
  })
  return { client, args, read }
}

async function homeDatabase(headline: string) {
  const { client, args } = database()
  const base = '_order int NOT NULL, _parent_id int NOT NULL, _path text NOT NULL, id varchar PRIMARY KEY, block_name varchar'
  const extra: Record<string, string> = {
    studio_home_blocks_hero: ', heading varchar',
    studio_home_blocks_about_section: ', heading varchar, text jsonb, image_id int, image_dark_id int',
  }
  for (const table of home.HOME_SECTION_TABLES) await client.exec(`CREATE TABLE ${table} (${base}${extra[table] || ''})`)
  await client.exec(`
    CREATE TABLE studio_about_blocks_about_bio_section (_order int, portrait_id int, portrait_dark_id int);
    INSERT INTO studio_home_blocks_numbered_grid VALUES (2, 1, 'sections', 'approach');
    INSERT INTO studio_home_blocks_marquee_section VALUES (3, 1, 'sections', 'work');
    INSERT INTO studio_home_blocks_social_links VALUES (4, 1, 'sections', 'contact');
  `)
  await client.query("INSERT INTO studio_home_blocks_hero VALUES (1, 1, 'sections', 'hero', NULL, $1)", [headline])
  const read = async () => ({
    headline: (await client.query<{ heading: string }>('SELECT heading FROM studio_home_blocks_hero')).rows[0].heading,
    // Info has a generated id, so its name stands in for it.
    order: (await client.query<{ name: string }>(`SELECT coalesce(block_name, id) AS name FROM (
      ${home.HOME_SECTION_TABLES.map((table) => `SELECT _order, id, block_name FROM ${table}`).join(' UNION ALL ')}
    ) sections ORDER BY _order`)).rows.map((row) => row.name),
  })
  return { client, args, read }
}

const HEADLINE = 'Fractional Head of Design\nfor early-stage startups'

test('the Home migration changes the headline, adds Info, moves the marquee after Contact, and can be undone', async () => {
  const { client, args, read } = await homeDatabase(HEADLINE)
  await client.exec('INSERT INTO studio_about_blocks_about_bio_section VALUES (1, 649, 650)')
  const before = await read()
  assert.deepEqual(before.order, ['hero', 'approach', 'work', 'contact'])

  await home.up(args)
  const after = await read()
  assert.deepEqual(after, {
    headline: 'Fractional design\nfor early-stage startups',
    order: ['hero', 'Info', 'approach', 'contact', 'work'],
  })
  const { rows: [info] } = await client.query('SELECT _parent_id, _path, heading, text, image_id, image_dark_id FROM studio_home_blocks_about_section')
  assert.deepEqual(info, {
    _parent_id: 1, _path: 'sections', heading: null, text: home.HOME_INFO_TEXT, image_id: 649, image_dark_id: 650,
  })

  await home.up(args)
  assert.deepEqual(await read(), after, 'running it twice must change nothing more')
  await home.down(args)
  assert.deepEqual(await read(), before)
  await client.close()
})

test('the Home migration keeps an edited headline, and adds Info without portraits when the Bio has none', async () => {
  const { client, args, read } = await homeDatabase(EDITED)
  await home.up(args)
  assert.deepEqual(await read(), { headline: EDITED, order: ['hero', 'Info', 'approach', 'contact', 'work'] })
  await client.close()
})

test('the Working together migration rewrites the saved copy, can run twice, and can be undone', async () => {
  const { client, args, read } = await workingTogetherDatabase({ introduction: edits[0].before, firstStep: lists[0].before[0] })
  const before = await read()
  await workingTogether.up(args)
  const after = await read()
  for (const edit of edits) assert.equal(after.section[edit.column], edit.after)
  assert.deepEqual(after.lists, lists.map((list) => list.after))
  await workingTogether.up(args)
  assert.deepEqual(await read(), after)
  await workingTogether.down(args)
  assert.deepEqual(await read(), before)
  await client.close()
})

test('the Working together migration leaves copy edited in the CMS alone', async () => {
  const { client, args, read } = await workingTogetherDatabase({ introduction: EDITED, firstStep: EDITED })
  const before = await read()
  await workingTogether.up(args)
  const after = await read()
  assert.equal(after.section.introduction, EDITED)
  assert.equal(after.section.design_partner_summary, edits[1].after)
  assert.deepEqual(after.lists, [before.lists[0], lists[1].after])
  await client.close()
})

test('the Working together copy is out of the first person', () => {
  const items = lists.flatMap((list) => list.after)
  for (const text of [...edits.map((edit) => edit.after), ...items]) assert.doesNotMatch(text, /\b(I|me|my|we|our)\b/i)
})

const richText = (text: string) => ({ root: { type: 'root', children: [{ type: 'paragraph', textFormat: 1, children: [{ type: 'text', text, format: 0 }] }] } })

test('the Approach migration rewrites only the saved descriptions, can run twice, and can be undone', async () => {
  const { client, args } = database()
  await client.exec('CREATE TABLE studio_home_blocks_numbered_grid_items (_order int, id varchar PRIMARY KEY, title varchar, text jsonb)')
  const saved = [...approach.APPROACH_EDITS.map((edit) => edit.before), EDITED]
  for (const [index, text] of saved.entries()) {
    await client.query('INSERT INTO studio_home_blocks_numbered_grid_items VALUES ($1, $2, $3, $4)', [index + 1, `item-${index}`, `Point ${index + 1}`, JSON.stringify(richText(text))])
  }
  const read = async () => (await client.query<{ text: unknown }>('SELECT text FROM studio_home_blocks_numbered_grid_items ORDER BY _order')).rows.map((row) => row.text)
  const rewritten = [...approach.APPROACH_EDITS.map((edit) => edit.after), EDITED].map(richText)

  await approach.up(args)
  assert.deepEqual(await read(), rewritten)
  await approach.up(args)
  assert.deepEqual(await read(), rewritten, 'running it twice must change nothing more')
  await approach.down(args)
  assert.deepEqual(await read(), saved.map(richText))
  await client.close()
})

test('the Approach copy is out of the first person', () => {
  for (const { after } of approach.APPROACH_EDITS) assert.doesNotMatch(after, /\b(I|me|my|we|us|our)\b/i)
})
