import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { buildIndexNowSubmission, INDEXNOW_KEY, indexNowPaths, notifyIndexNow } from '../src/lib/indexNow'

test('only published, visible documents are submitted to IndexNow', () => {
  assert.deepEqual(indexNowPaths('notes', { slug: 'urgency', _status: 'published' }), ['/notes/urgency', '/notes'])
  assert.deepEqual(indexNowPaths('notes', { slug: 'urgency', _status: 'draft' }), [])
  assert.deepEqual(indexNowPaths('pages', { slug: 'home', status: 'published' }), ['/'])
  assert.deepEqual(indexNowPaths('pages', { slug: 'about', status: 'draft' }), [])
  assert.deepEqual(indexNowPaths('projects', { slug: 'kale', hide: true }), [])
  assert.deepEqual(indexNowPaths('side-projects', { slug: 'dilly' }), ['/playground/dilly', '/playground'])
  assert.deepEqual(indexNowPaths('clients', { slug: 'acme' }), [])
})

test('submissions use the canonical host and a key file search engines can check', async () => {
  const body = buildIndexNowSubmission(['/notes/a', '/notes', '/notes'], 'https://www.gabrielvaldivia.com')
  assert.equal(body.host, 'www.gabrielvaldivia.com')
  assert.equal(body.keyLocation, `https://www.gabrielvaldivia.com/${INDEXNOW_KEY}.txt`)
  assert.deepEqual(body.urlList, ['https://www.gabrielvaldivia.com/notes/a', 'https://www.gabrielvaldivia.com/notes'])
  assert.equal(await readFile(new URL(`../public/${INDEXNOW_KEY}.txt`, import.meta.url), 'utf8'), INDEXNOW_KEY)
})

test('IndexNow stays quiet outside production', async () => {
  const previous = process.env.VERCEL_ENV
  delete process.env.VERCEL_ENV
  // Would throw outside a request scope if it tried to schedule a submission.
  await notifyIndexNow(['/notes/a'])
  if (previous === undefined) delete process.env.VERCEL_ENV
  else process.env.VERCEL_ENV = previous
})
