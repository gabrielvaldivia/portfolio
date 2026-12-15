import assert from 'node:assert/strict'
import { test } from 'node:test'
import { orderPersonalNavigationItems, orderStudioNavigationItems, studioFallbackNavigationItems } from '../src/lib/siteNavigation'
import { forStudio } from '../src/lib/studioMetadata'
import { buildPageMetadata } from '../src/lib/pageMetadata'

test('the studio menu keeps CMS order and titles for its sections, then Working together', () => {
  const items = orderStudioNavigationItems([
    { label: 'Home', url: '/' },
    { label: 'Studio', url: '/about' },
    { label: 'Notes', url: '/notes' },
    { label: 'Selected work', url: '/work' },
    { label: 'Playground', url: '/playground' },
    { label: 'Clients', url: '/clients' },
    { label: 'People', url: '/people' },
    { label: 'Press', url: '/press' },
  ])
  assert.deepEqual(items.map((item) => [item.label, item.url]), [
    ['Home', '/'],
    ['Studio', '/about'],
    ['Selected work', '/work'],
    ['Clients', '/clients'],
    ['Working together', '/working-together'],
  ])
  // With none of its sections in the CMS, the studio menu falls back to its defaults.
  for (const pages of [[], [{ label: 'Notes', url: '/notes' }], studioFallbackNavigationItems]) {
    assert.deepEqual(orderStudioNavigationItems(pages).map((item) => item.url), ['/', '/about', '/work', '/clients', '/working-together'])
  }
})

test('the gabrielvaldivia.com menu leaves out Clients, which lives on valdivia.works, and About, linked from Home', () => {
  const items = orderPersonalNavigationItems([
    { label: 'Home', url: '/' },
    { label: 'About', url: '/about' },
    { label: 'Work', url: '/work' },
    { label: 'Clients', url: '/clients' },
    { label: 'People', url: '/people' },
  ])
  assert.deepEqual(items.map((item) => item.url), ['/', '/work', '/notes', '/photos', '/people'])
})

test('shared page metadata carries the studio name on valdivia.works', () => {
  const metadata = forStudio(buildPageMetadata({ meta: { title: 'Work' } }, {
    fallbackTitle: 'Work',
    canonicalPath: '/work',
    markdownPath: '/work/index.md',
  }))
  assert.equal(metadata.title, 'Work — Valdivia Works')
  assert.equal((metadata.openGraph as { title?: string }).title, 'Work — Valdivia Works')
  assert.equal((metadata.openGraph as { siteName?: string }).siteName, 'Valdivia Works')
  assert.equal((metadata.twitter as { title?: string }).title, 'Work — Valdivia Works')
  // Relative, so the studio layout's metadataBase resolves it on valdivia.works.
  assert.equal(metadata.alternates?.canonical, '/work')
  assert.equal(metadata.alternates?.types, undefined)
  assert.equal(forStudio({ title: 'Working together | Gabriel Valdivia' }).title, 'Working together — Valdivia Works')
  assert.equal(forStudio({ title: 'Gabriel Valdivia' }).title, 'Valdivia Works')
  assert.equal(forStudio({ title: 'Valdivia Works' }).title, 'Valdivia Works')
})
