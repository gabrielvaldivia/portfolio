import assert from 'node:assert/strict'
import { test } from 'node:test'
import { orderPersonalNavigationItems, orderSiteNavigationItems, orderStudioNavigationItems, studioFallbackNavigationItems } from '../src/lib/siteNavigation'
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

test('the gabrielvaldivia.com menu links to valdivia.works in place of Work, and leaves out About, Photos, People and Clients', () => {
  const menu = ['/', 'https://valdivia.works', '/notes', '/playground', '/interviews', '/talks', '/credits']
  const pages = [
    { label: 'Home', url: '/' },
    { label: 'About', url: '/about' },
    { label: 'Work', url: '/work' },
    { label: 'Playground', url: '/playground' },
    { label: 'Clients', url: '/clients' },
    { label: 'People', url: '/people' },
  ]
  assert.deepEqual(orderPersonalNavigationItems(pages).map((item) => item.url), menu)
  // The layout passes pages already in the shared order, with Notes and Photos added.
  assert.deepEqual(orderPersonalNavigationItems(orderSiteNavigationItems(pages)).map((item) => item.url), menu)
  // A page published later still joins the menu, before Credits.
  assert.deepEqual(orderPersonalNavigationItems([...pages, { label: 'Press', url: '/press' }]).map((item) => item.url), [...menu.slice(0, -1), '/press', '/credits'])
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
