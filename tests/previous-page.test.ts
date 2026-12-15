import assert from 'node:assert/strict'
import { test } from 'node:test'
import { findPreviousPage } from '../src/lib/previousPage'

const entries = (...urls: (string | null)[]) => urls.map((url, index) => ({ key: `entry-${index}`, url: url && `https://valdivia.works${url}` }))
const previous = (urls: (string | null)[], index = urls.length - 1) => findPreviousPage(entries(...urls), index)?.key

test('a project opened from another page returns to it', () => {
  assert.equal(previous(['/', '/work', '/work/dex']), 'entry-1')
  assert.equal(previous(['/', '/work/dex', '/work/kale']), 'entry-1')
})

test('other spots on the same project do not count as the page before it', () => {
  assert.equal(previous(['/clients', '/work/dex', '/work/dex#module-1', '/work/dex?ref=home']), 'entry-0')
  assert.equal(previous(['/work/dex', '/work/dex#module-1']), undefined)
})

test('pages ahead in the history are ignored', () => {
  assert.equal(previous(['/', '/work/dex', '/work'], 1), 'entry-0')
  assert.equal(previous(['/work/dex', '/work'], 0), undefined)
})

test('a visit that starts on the project has no page before it', () => {
  assert.equal(previous(['/work/dex']), undefined)
  assert.equal(previous([null, '/work/dex']), undefined)
  assert.equal(findPreviousPage([], -1), undefined)
})
