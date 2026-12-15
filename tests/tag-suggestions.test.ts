import assert from 'node:assert/strict'
import { test } from 'node:test'
import { collectTags, matchSpelling, matchTags } from '../src/lib/tagSuggestions'

const known = collectTags([
  { tags: ['Fintech', 'Health'] },
  { tags: ['health', ' AI ', 'Infinity', ''] },
  { tags: null },
  { tags: ['Fintech', 3] },
  null,
], 'tags')

test('collects each tag once, ignoring case and empty values', () => {
  assert.deepEqual(known, ['AI', 'Fintech', 'Health', 'Infinity'])
  assert.deepEqual(collectTags(undefined, 'tags'), [])
})

test('matches typed text anywhere, with tags that start with it first', () => {
  assert.deepEqual(matchTags(['Infinity', 'Fintech'], 'FIN', []), ['Fintech', 'Infinity'])
  assert.deepEqual(matchTags(known, 'zzz', []), [])
})

test('does not offer chosen tags again', () => {
  assert.deepEqual(matchTags(known, 'fin', ['fintech']), ['Infinity'])
  assert.deepEqual(matchTags(known, '', ['AI']), ['Fintech', 'Health', 'Infinity'])
})

test('reuses an existing spelling and keeps new tags as typed', () => {
  assert.equal(matchSpelling(known, 'fintech'), 'Fintech')
  assert.equal(matchSpelling(known, ' Robotics '), 'Robotics')
})
