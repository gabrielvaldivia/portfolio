import assert from 'node:assert/strict'
import test from 'node:test'
import { hasUnpublishedChanges } from '../src/lib/noteChanges'

const paragraph = (text: string, extra = {}) => ({
  type: 'paragraph', version: 1, format: '', indent: 0, direction: null, textFormat: 0, textStyle: '',
  children: [{ type: 'text', version: 1, text, mode: 'normal', style: '', detail: 0, format: 0 }], ...extra,
})
const body = (...children: unknown[]) => ({ root: { type: 'root', version: 1, direction: null, format: '', indent: 0, children } })
const published = {
  id: 76, title: 'Iteration vs variation', slug: 'iteration-vs-variation', publishedAt: '2026-12-09T13:50:28.000Z',
  excerpt: null, coverImage: 12, meta: { title: null, description: null, image: null },
  body: body(paragraph('One'), paragraph('Two')), views: 10, likes: 2, _status: 'published', updatedAt: '2026-12-09T13:50:28.683Z',
}

test('a note that reads the same as the published one has nothing to publish', () => {
  assert.equal(hasUnpublishedChanges(published, published), false)
  // Autosave, readers and an emptied field change these without changing the note
  assert.equal(hasUnpublishedChanges({
    ...published, views: 565, likes: 148, _status: 'draft', updatedAt: '2026-12-16T13:08:00.601Z', excerpt: '', meta: {},
  }, published), false)
})

test('moving the cursor through the body, or the order of its keys, is not a change', () => {
  const { children, ...rest } = paragraph('One', { direction: 'ltr', textFormat: 1, textStyle: 'color: red' })
  assert.equal(hasUnpublishedChanges({ ...published, body: body({ children, ...rest }, paragraph('Two')) }, published), false)
})

test('every edit to the note is a change', () => {
  const edits = {
    title: 'Variation', slug: 'variation', publishedAt: '2026-12-10T00:00:00.000Z', excerpt: 'Short', coverImage: null,
    meta: { title: 'Search title' },
  }
  for (const [field, value] of Object.entries(edits)) {
    assert.equal(hasUnpublishedChanges({ ...published, [field]: value }, published), true, field)
  }
  const bold = paragraph('One')
  bold.children[0].format = 1
  for (const children of [[paragraph('One')], [paragraph('One'), paragraph('Two!')], [paragraph('Two'), paragraph('One')], [bold, paragraph('Two')], [paragraph('One', { format: 'center' }), paragraph('Two')]]) {
    assert.equal(hasUnpublishedChanges({ ...published, body: body(...children) }, published), true)
  }
})
