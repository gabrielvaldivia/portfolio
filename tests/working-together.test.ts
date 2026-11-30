import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { PGlite } from '@electric-sql/pglite'
import { drizzle } from 'drizzle-orm/pglite'
import { PgDialect } from 'drizzle-orm/pg-core'
import type { SQL } from 'drizzle-orm'
import { BasePayload, buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { WorkingTogether } from '../src/globals/WorkingTogether'
import { withGlobalCmsUserAccess } from '../src/lib/cmsAccess'
import { withGlobalRevalidation } from '../src/lib/contentRevalidation'
import { readWorkingTogether } from '../src/lib/workingTogether'
import { up } from '../src/migrations/20261130_180000_add_working_together_global'

const client = new PGlite()
const payload = new BasePayload()
const migrationDB = { execute: (query: SQL) => client.exec(new PgDialect().sqlToQuery(query).sql) }
let refreshes = 0
const user = { id: 1, collection: 'users' }
const options = { slug: 'working-together' as const, user, overrideAccess: false }

before(async () => {
  await payload.init({
    disableDBConnect: true,
    disableOnInit: true,
    config: buildConfig({
      secret: 'working-together-integration-test',
      telemetry: false,
      typescript: { autoGenerate: false },
      db: postgresAdapter({ pool: { connectionString: 'postgres://unused' }, push: false }),
      collections: [{ slug: 'projects', timestamps: false, access: { read: () => true }, fields: [
        { name: 'title', type: 'text' }, { name: 'slug', type: 'text' }, { name: 'subtitle', type: 'text' },
      ] }],
      globals: [withGlobalRevalidation(withGlobalCmsUserAccess({ ...WorkingTogether, lockDocuments: false }), () => { refreshes++ })],
    }),
  })
  payload.db.drizzle = drizzle(client, { schema: payload.db.schema }) as never
  payload.db.initializing = Promise.resolve()
  await client.exec(`CREATE TABLE projects (id serial PRIMARY KEY, title varchar, slug varchar, subtitle varchar);
    INSERT INTO projects (title, slug) VALUES ('Dex', 'dex'), ('Workmate', 'workmate'), ('Twinsi', 'twinsi'), ('Sensible', 'sensible'), ('Supper', 'supper'), ('ORA', 'ora');`)
  await up({ db: migrationDB } as never)
})

after(async () => { await client.close() })

test('the migration preserves current prices, copy, steps, and ordered example projects', async () => {
  const content = await readWorkingTogether(payload)
  assert.equal(content.title, 'Working together')
  assert.equal(content.engagements[0].price, '$10,000')
  assert.equal(content.engagements[1].price, '$5,000')
  assert.deepEqual(content.engagements.map(model => model.steps.length), [3, 3])
  assert.deepEqual(content.engagements.map(model => model.examples.map(project => project.slug)), [
    ['dex', 'workmate', 'twinsi'], ['sensible', 'supper', 'ora'],
  ])
})

test('CMS saves change page content and example order, and trigger page revalidation', async () => {
  await payload.updateGlobal({ ...options, data: {
    title: 'Let’s work together',
    introduction: 'A new introduction.',
    contactHeading: 'Tell me about your project.',
    designerInResidence: {
      name: 'Embedded designer', price: '$6,000', cadence: '/ month', availability: 'Fully booked',
      summary: 'Updated card summary.', description: 'Updated full description.', terms: 'Updated terms.',
      steps: [{ text: 'First revised step.' }, { text: 'Second revised step.' }],
      examples: [6, 4],
    },
  } })
  const content = await readWorkingTogether(payload)
  assert.equal(content.title, 'Let’s work together')
  assert.equal(content.introduction, 'A new introduction.')
  assert.equal(content.contactHeading, 'Tell me about your project.')
  const model = content.engagements[1]
  assert.equal(model.slug, 'designer-in-residence', 'editing the name must preserve existing section links')
  assert.equal(model.name, 'Embedded designer')
  assert.equal(model.price, '$6,000')
  assert.equal(model.cadence, '/ month')
  assert.equal(model.availability, 'Fully booked')
  assert.equal(model.summary, 'Updated card summary.')
  assert.equal(model.description, 'Updated full description.')
  assert.equal(model.terms, 'Updated terms.')
  assert.deepEqual(model.steps, ['First revised step.', 'Second revised step.'])
  assert.deepEqual(model.examples.map(project => project.slug), ['ora', 'sensible'])
  assert.equal(refreshes, 1)

  await payload.updateGlobal({ ...options, data: { designerInResidence: { examples: [] } } })
  assert.deepEqual((await readWorkingTogether(payload)).engagements[1].examples, [])
  assert.equal(refreshes, 2)
})

test('re-running the seed migration leaves saved edits and cleared examples intact', async () => {
  const before = await readWorkingTogether(payload)
  await up({ db: migrationDB } as never)
  assert.deepEqual(await readWorkingTogether(payload), before)
  assert.equal((await client.query<{ count: number }>('SELECT count(*)::int AS count FROM working_together')).rows[0].count, 1)
})

test('anonymous clients cannot read gated content or update the global', async () => {
  await assert.rejects(payload.findGlobal({ slug: 'working-together', overrideAccess: false }))
  await assert.rejects(payload.updateGlobal({ slug: 'working-together', overrideAccess: false, data: { title: 'Unauthorized' } }))
  await assert.rejects(payload.updateGlobal({ ...options, user: { id: 1, collection: 'payload-mcp-api-keys' }, data: { title: 'Unauthorized' } }))
  assert.equal((await readWorkingTogether(payload)).title, 'Let’s work together')
})
