import assert from 'node:assert/strict'
import test from 'node:test'
import { getAboutPagePortraits } from '../src/lib/aboutBio'
import { latestNoteItems, latestPlaygroundItems, latestTalkItems } from '../src/lib/homeLists'
import { socialTextLinks } from '../src/lib/socialLinks'

test('Home lists the three newest notes', () => {
  const notes = [
    { id: 4, title: 'Iteration vs variation', slug: 'iteration-vs-variation', publishedAt: '2026-12-09T13:50:28.680Z' },
    { id: 3, title: 'The discipline of deletion', slug: 'the-discipline-of-deletion', publishedAt: '2026-12-01T14:24:04.035Z' },
    { id: 2, title: 'Urgency is a skill', slug: 'urgency-is-a-skill', publishedAt: null, createdAt: '2026-11-08T17:10:03.308Z' },
    { id: 1, title: 'Older', slug: 'older', publishedAt: '2026-10-20T17:48:57.046Z' },
  ]

  assert.deepEqual(latestNoteItems(notes), [
    { id: '4', title: 'Iteration vs variation', href: '/notes/iteration-vs-variation' },
    { id: '3', title: 'The discipline of deletion', href: '/notes/the-discipline-of-deletion' },
    { id: '2', title: 'Urgency is a skill', href: '/notes/urgency-is-a-skill' },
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
    { id: '2', title: 'Dilly', href: '/playground/dilly', description: 'Pickleball fighters' },
    { id: '4', title: 'Conga', href: '/playground/conga', description: null },
    { id: '5', title: 'Campground', href: '/playground/campground', description: null },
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

test('Home lists the most recent talks and interviews from the About page', () => {
  const aboutSections = [
    { blockType: 'aboutBioSection' },
    { blockType: 'aboutTalksSection', talks: [
      { id: 't1', title: 'Designing At The Speed of Startups', event: 'Config', year: '2025', url: 'https://example.com/config' },
      { id: 't2', title: 'Private By Default', event: 'Front Conference', year: '2021' },
    ] },
    { blockType: 'aboutInterviewsSection', interviews: [
      { id: 'i1', title: 'Dive Club', event: 'Dive Club', year: '2025' },
      { id: 'i2', title: 'Undated', event: 'Somewhere' },
    ] },
  ]

  assert.deepEqual(latestTalkItems(aboutSections), [
    { id: 't1', title: 'Designing At The Speed of Startups', href: 'https://example.com/config', description: 'Config' },
    { id: 'i1', title: 'Dive Club', href: null, description: 'Dive Club' },
    { id: 't2', title: 'Private By Default', href: null, description: 'Front Conference' },
  ])
})
