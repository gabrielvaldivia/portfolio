import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PGlite } from '@electric-sql/pglite'
import { sql } from '@payloadcms/db-postgres'
import { drizzle } from 'drizzle-orm/pglite'
import { getModuleLikeTargetId, getNoteLikeTargetId, getPhotoLikeTargetId } from '../src/lib/moduleLikes'
import { studioActivityFilter } from '../src/lib/studioActivity'

test('Activity on valdivia.works keeps likes on the work and leaves out everything else', async () => {
  const client = new PGlite()
  const db = drizzle(client)
  const block = { id: 'module-1', blockType: 'image' }
  const rows = [
    ['work', 'like', getModuleLikeTargetId('project:dex', block, 0)],
    ['playground', 'like', getModuleLikeTargetId('side-project:sky', block, 0)],
    ['photo', 'like', getPhotoLikeTargetId('a-photo')],
    ['note', 'like', getNoteLikeTargetId('hello')],
    ['highlight', 'highlight', getNoteLikeTargetId('hello')],
    ['chat', 'chat', null],
  ]
  await client.exec('CREATE TABLE activity_rows (name text, event_type text, target_id varchar);')
  for (const [name, type, target] of rows) await db.execute(sql`INSERT INTO activity_rows VALUES (${name}, ${type}, ${target})`)
  const kept = await db.execute(sql`SELECT name FROM activity_rows WHERE ${studioActivityFilter}`)
  assert.deepEqual(kept.rows, [{ name: 'work' }])
  await client.close()
})
