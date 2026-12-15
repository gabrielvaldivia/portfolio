import assert from 'node:assert/strict'
import { test } from 'node:test'
import { orderStudioNavigationItems, studioFallbackNavigationItems } from '../src/lib/siteNavigation'
import { forStudio } from '../src/lib/studioMetadata'
import { buildPageMetadata } from '../src/lib/pageMetadata'
import { withoutPrices } from '../src/lib/workingTogether'
import { DEFAULT_ENGAGEMENTS } from '../src/data/workingTogetherContent'

process.env.PAYLOAD_SECRET = 'studio-site-test-secret'
const { engagementNotification, siteForHost } = await import('../src/lib/engagementAccess')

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

test('hidden prices leave the rest of Working together intact', () => {
  const content = {
    title: 'Working together',
    introduction: 'Two engagement models.',
    contactHeading: "Let's talk.",
    engagements: DEFAULT_ENGAGEMENTS.map((engagement) => ({ ...engagement, steps: [...engagement.steps], examples: [] })),
  }
  const hidden = withoutPrices(content)
  for (const [index, engagement] of hidden.engagements.entries()) {
    assert.equal(engagement.price, null)
    assert.equal(engagement.cadence, null)
    assert.equal(engagement.terms, content.engagements[index].terms)
    assert.deepEqual(engagement.steps, content.engagements[index].steps)
  }
  assert.ok(!JSON.stringify(hidden).includes(DEFAULT_ENGAGEMENTS[0].price))
  assert.equal(content.engagements[0].price, DEFAULT_ENGAGEMENTS[0].price, 'the original is not modified')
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

test('a pricing viewer on valdivia.works is reported as one', () => {
  assert.equal(siteForHost('valdivia.works').key, 'studio')
  assert.equal(siteForHost('www.gabrielvaldivia.com').key, 'personal')
  assert.equal(siteForHost(null).key, 'personal')

  const now = new Date('2026-12-15T12:00:00Z')
  const personal = engagementNotification('reader@example.com', now)
  const studio = engagementNotification('reader@example.com', now, siteForHost('valdivia.works'))
  assert.match(studio.message.subject, /New Valdivia Works pricing viewer: reader@example\.com$/)
  assert.match(studio.message.text, /reader@example\.com entered their email to see your pricing on Valdivia Works\./)
  assert.match(studio.message.text, /Page: https:\/\/valdivia\.works\/working-together/)
  assert.match(personal.message.subject, /New engagement models viewer: reader@example\.com$/)
  assert.notEqual(studio.idempotencyKey, personal.idempotencyKey)
})
