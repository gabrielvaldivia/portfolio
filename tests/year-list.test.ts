import assert from 'node:assert/strict'
import test from 'node:test'
import { getAboutPagePortraits } from '../src/lib/aboutBio'
import { aboutList, groupByYear, menuListItems } from '../src/lib/yearList'

test('lists group entries by year, newest first, keeping their order within a year', () => {
  const groups = groupByYear([
    { id: '1', title: 'Gepetto', year: '2025' },
    { id: '2', title: 'Dilly', year: '2026' },
    { id: '3', title: 'Undated', year: null },
    { id: '4', title: 'Conga', year: '2026' },
  ])
  assert.deepEqual(groups.map(({ year, entries }) => [year, entries.map((entry) => entry.title)]), [
    ['2026', ['Dilly', 'Conga']],
    ['2025', ['Gepetto']],
    ['Other', ['Undated']],
  ])
  assert.deepEqual(groupByYear([]), [])
})

test('Talks and Interviews list what is entered on the About page by event, newest first', () => {
  const aboutSections = [
    { blockType: 'aboutBioSection' },
    { blockType: 'aboutTalksSection', title: 'Speaking', talks: [
      { title: 'No link yet', event: 'Front Conference' },
      { id: 't1', title: 'Designing At The Speed of Startups', event: 'Config', location: 'San Francisco, CA', year: 2025, url: 'https://example.com/config' },
      { id: 't3', title: null },
      { id: 't4', event: 'UXU APAC', year: '2019' },
    ] },
  ]
  assert.deepEqual(aboutList(aboutSections, 'talks'), { title: 'Speaking', items: [
    { id: 't1', title: 'Config', href: 'https://example.com/config', description: 'Designing At The Speed of Startups', location: 'San Francisco, CA', year: '2025' },
    { id: 't4', title: 'UXU APAC', href: null, description: null, location: null, year: '2019' },
    { id: 'talks-0', title: 'Front Conference', href: null, description: 'No link yet', location: null, year: null },
  ] })
  assert.deepEqual(aboutList(aboutSections, 'interviews'), { title: 'Interviews', items: [] })
})

test('menu lists follow the page order and leave out entries without a link', () => {
  assert.deepEqual(menuListItems([
    { id: '1', title: 'Gepetto', href: '/playground/gepetto', year: '2025' },
    { id: '2', title: 'Dilly', href: '/playground/dilly', year: '2026' },
    { id: '3', title: 'No link yet', href: null, year: '2026' },
  ]), [
    { title: 'Dilly', url: '/playground/dilly' },
    { title: 'Gepetto', url: '/playground/gepetto' },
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
