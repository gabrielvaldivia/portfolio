import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { CollectionConfig, GlobalConfig } from 'payload'
import { withContentRevalidation, withGlobalRevalidation } from '../src/lib/contentRevalidation'

function collection(slug: string, schedule: () => void) {
  return withContentRevalidation({ slug, fields: [] } as CollectionConfig, schedule)
}

test('publishing, editing, unpublishing and deleting notes refresh public content', async () => {
  let refreshes = 0
  const notes = collection('notes', () => { refreshes++ })
  const change = notes.hooks!.afterChange!.at(-1)!
  const published = { id: 1, _status: 'published', slug: 'old-title' }
  const renamed = { ...published, slug: 'new-title' }
  for (const [doc, previousDoc, context] of [
    [published, { _status: 'draft' }, {}],
    [renamed, published, {}],
    [{ ...renamed, _status: 'draft' }, renamed, { cancelNoteSchedule: true }],
  ]) {
    assert.equal(await change({ doc, previousDoc, context, req: {} } as any), doc)
  }
  await notes.hooks!.afterDelete!.at(-1)!({ doc: published, req: {} } as any)
  await notes.hooks!.afterDelete!.at(-1)!({ doc: { ...published, _status: 'draft' }, req: {} } as any)
  assert.equal(refreshes, 5)
})

test('drafts refresh gallery and scheduler caches without invalidating published pages', async () => {
  const refreshes: { tags: readonly string[]; pages: boolean }[] = []
  const notes = withContentRevalidation({ slug: 'notes', fields: [] }, (_req, options) => { refreshes.push(options) })
  const change = notes.hooks!.afterChange!.at(-1)!
  const draft = { _status: 'draft', scheduledFor: '2099-01-01' }
  await change({ doc: draft, previousDoc: { _status: 'published' }, context: {}, req: {} } as any)
  await change({ doc: draft, context: { cancelNoteSchedule: true }, req: {} } as any)
  await change({ doc: { _status: 'published' }, context: { skipNoteNewsletter: true }, req: {} } as any)
  assert.equal(refreshes.length, 2)
  for (const refresh of refreshes) {
    assert.equal(refresh.pages, false)
    assert.deepEqual(refresh.tags, ['gallery-photos', 'activity-targets', 'background-work'])
  }
})

test('publication and deletion refresh shared content and the worker schedule', async () => {
  const refreshes: { tags: readonly string[]; pages: boolean }[] = []
  const notes = withContentRevalidation({ slug: 'notes', fields: [] }, (_req, options) => { refreshes.push(options) })
  await notes.hooks!.afterChange!.at(-1)!({ doc: { _status: 'published' }, previousDoc: { _status: 'draft' }, context: {}, req: {} } as any)
  await notes.hooks!.afterDelete!.at(-1)!({ doc: { _status: 'draft' }, req: {} } as any)
  for (const refresh of refreshes) {
    assert.equal(refresh.pages, true)
    for (const tag of ['gallery-photos', 'activity-targets', 'chat-page-content', 'note-highlight-text', 'background-work']) {
      assert.ok(refresh.tags.includes(tag), `missing invalidation for ${tag}`)
    }
  }
})

test('public content preserves existing hooks and invalidates on saves and deletions', async () => {
  let refreshes = 0
  const existing = async ({ doc }: any) => doc
  const pages = withContentRevalidation({ slug: 'pages', fields: [], hooks: { afterChange: [existing] } }, () => { refreshes++ })
  assert.equal(pages.hooks!.afterChange![0], existing)
  await pages.hooks!.afterChange!.at(-1)!({ doc: { status: 'draft' }, previousDoc: { status: 'published' }, req: {} } as any)
  await pages.hooks!.afterDelete!.at(-1)!({ doc: {}, req: {} } as any)
  const settings = withGlobalRevalidation({ slug: 'site-settings', fields: [] } as GlobalConfig, () => { refreshes++ })
  await settings.hooks!.afterChange!.at(-1)!({ doc: {}, req: {} } as any)
  assert.equal(refreshes, 3)
})

test('subscriber, account and conversation activity never invalidates the public site', () => {
  for (const slug of ['note-subscribers', 'users', 'conversations']) {
    const config = { slug, fields: [] } as CollectionConfig
    assert.equal(withContentRevalidation(config, () => assert.fail('unexpected invalidation')), config)
  }
})

test('unpublishing a note refreshes public pages while draft saves over it do not', async () => {
  const refreshes: boolean[] = []
  const notes = withContentRevalidation({ slug: 'notes', fields: [] }, (_req, options) => { refreshes.push(options.pages) })
  const change = notes.hooks!.afterChange!.at(-1)!
  const savedStatus = (status: string) => ({ payload: { findByID: async () => ({ _status: status }) } })
  const draft = { id: 1, _status: 'draft' }
  const previousDoc = { id: 1, _status: 'published' }
  await change({ doc: draft, previousDoc, context: {}, req: savedStatus('draft') } as any)
  await change({ doc: draft, previousDoc, context: {}, req: savedStatus('published') } as any)
  assert.deepEqual(refreshes, [true, false])
})

test('new media uploads do not refresh the site until content links them', async () => {
  let refreshes = 0
  const media = collection('media', () => { refreshes++ })
  const change = media.hooks!.afterChange!.at(-1)!
  await change({ doc: { id: 1 }, operation: 'create', context: {}, req: {} } as any)
  assert.equal(refreshes, 0)
  await change({ doc: { id: 1 }, previousDoc: { id: 1 }, operation: 'update', context: {}, req: {} } as any)
  assert.equal(refreshes, 1)
})

test('CMS edits refresh every page through the same implicit tag revalidatePath uses', async () => {
  const { ALL_PAGES_CACHE_TAG } = await import('../src/lib/contentRevalidation')
  const { NEXT_CACHE_IMPLICIT_TAG_ID } = await import('next/dist/lib/constants.js')
  // If Next.js renames its implicit tags, edits would stop refreshing pages until hourly expiry.
  assert.equal(ALL_PAGES_CACHE_TAG, `${NEXT_CACHE_IMPLICIT_TAG_ID}/layout`)
  const revalidate = await import('next/dist/server/web/spec-extension/revalidate.js')
  const source = revalidate.revalidatePath.toString()
  assert.match(source, /normalizedPath \+= `\$\{normalizedPath\.endsWith\('\/'\) \? '' : '\/'\}\$\{type\}`/)
})
