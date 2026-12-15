import assert from 'node:assert/strict'
import test from 'node:test'
import { getAboutPagePortraits } from '../src/lib/aboutBio'
import { latestNoteItems, latestPlaygroundItems } from '../src/lib/homeLists'
import { socialTextLinks } from '../src/lib/socialLinks'

test('Home lists the three newest notes with their dates', () => {
  const notes = [
    { id: 4, title: 'Iteration vs variation', slug: 'iteration-vs-variation', publishedAt: '2026-12-09T13:50:28.680Z' },
    { id: 3, title: 'The discipline of deletion', slug: 'the-discipline-of-deletion', publishedAt: '2026-12-01T14:24:04.035Z' },
    { id: 2, title: 'Urgency is a skill', slug: 'urgency-is-a-skill', publishedAt: null, createdAt: '2026-11-08T17:10:03.308Z' },
    { id: 1, title: 'Older', slug: 'older', publishedAt: '2026-10-20T17:48:57.046Z' },
  ]

  assert.deepEqual(latestNoteItems(notes), [
    { id: '4', title: 'Iteration vs variation', href: '/notes/iteration-vs-variation', meta: 'Dec 9, 2026' },
    { id: '3', title: 'The discipline of deletion', href: '/notes/the-discipline-of-deletion', meta: 'Dec 1, 2026' },
    { id: '2', title: 'Urgency is a skill', href: '/notes/urgency-is-a-skill', meta: 'Nov 8, 2026' },
  ])
})

test('Home lists the first Playground projects in the Playground page order', () => {
  const projects = [
    { id: 1, title: 'Gepetto', slug: 'gepetto', year: '2025', description: 'Group chat' },
    { id: 2, title: 'Dilly', slug: 'dilly', year: '2026', description: 'Pickleball fighters' },
    { id: 3, title: 'Undated', slug: null, year: null },
    { id: 4, title: 'Conga', slug: 'conga', year: 2026, description: null },
    { id: 5, title: 'Campground', slug: 'campground', year: '2026' },
  ]

  assert.deepEqual(latestPlaygroundItems(projects), [
    { id: '2', title: 'Dilly', href: '/playground/dilly', description: 'Pickleball fighters', meta: '2026' },
    { id: '4', title: 'Conga', href: '/playground/conga', description: null, meta: '2026' },
    { id: '5', title: 'Campground', href: '/playground/campground', description: null, meta: '2026' },
  ])
  assert.deepEqual(latestPlaygroundItems(projects, 5).slice(3).map((item) => [item.title, item.href]), [
    ['Gepetto', '/playground/gepetto'],
    ['Undated', null],
  ])
})

test('the About page prefers its Bio portraits over a Home About section', () => {
  const bioLight = { url: 'https://example.com/bio-light.jpg' }
  const bioDark = { url: 'https://example.com/bio-dark.jpg' }
  const homeLight = { url: 'https://example.com/home-light.jpg' }

  assert.deepEqual(getAboutPagePortraits({ portrait: bioLight, portraitDark: bioDark }, { image: homeLight }), { image: bioLight, darkImage: bioDark })
  assert.deepEqual(getAboutPagePortraits({ portrait: bioLight }, { image: homeLight }), { image: bioLight, darkImage: bioLight })
  assert.deepEqual(getAboutPagePortraits({ portrait: null }, { image: homeLight }), { image: homeLight, darkImage: homeLight })
  assert.equal(getAboutPagePortraits(undefined, undefined).image.url, '/images/about-portrait.jpg')
})

test('Home intro lists the contact links as text', () => {
  assert.deepEqual(socialTextLinks([
    { platform: 'Email', url: 'hello@example.com' },
    { platform: 'Twitter', url: 'https://x.com/example' },
    { platform: 'LinkedIn', url: 'https://www.linkedin.com/in/example' },
    { platform: 'Instagram', url: 'https://instagram.com/example' },
    { platform: 'Substack', url: '' },
    { platform: null, url: 'https://example.com' },
  ]), [
    { label: 'Email', href: 'mailto:hello@example.com', external: false },
    { label: 'X', href: 'https://x.com/example', external: true },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/example', external: true },
    { label: 'Threads', href: 'https://www.threads.com/@gabrielvaldivia', external: true },
  ])
})
