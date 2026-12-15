import assert from 'node:assert/strict'
import test from 'node:test'
import { eventListItems, groupByYear, menuListItems } from '../src/lib/yearList'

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

test('Talks and Interviews list their entries by event, newest first', () => {
  assert.deepEqual(eventListItems([
    { title: 'No link yet', event: 'Front Conference' },
    { id: 't1', title: 'Designing At The Speed of Startups', event: 'Config', year: 2025, url: 'https://example.com/config' },
    { id: 't3', title: null },
    { id: 't4', event: 'UXU APAC', year: '2019' },
  ]), [
    { id: 't1', title: 'Config', href: 'https://example.com/config', description: 'Designing At The Speed of Startups', year: '2025' },
    { id: 't4', title: 'UXU APAC', href: null, description: null, year: '2019' },
    { id: '0', title: 'Front Conference', href: null, description: 'No link yet', year: null },
  ])
  assert.deepEqual(eventListItems(undefined), [])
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
