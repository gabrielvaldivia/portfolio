import assert from 'node:assert/strict'
import { test } from 'node:test'
import { clientLogoAt, listClientLogos, shuffle } from '../src/lib/clientLogos'

test('only clients with a name and a logo are listed', () => {
  const logo = (id: number) => ({ url: `/${id}.svg` })
  const clients = [
    { id: 1, name: 'Zed', logo: logo(1) },
    { id: 2, name: 'Abe', logo: logo(2) },
    { id: 3, name: 'No logo', logo: null },
    { id: 4, name: 'Broken', logo: 12 },
    { id: 5, name: null, logo: logo(5) },
  ]
  assert.deepEqual(listClientLogos(clients), [{ id: '2', name: 'Abe', url: '/2.svg' }, { id: '1', name: 'Zed', url: '/1.svg' }])
})

test('shuffling keeps every logo and leaves the list itself alone', () => {
  const items = Array.from({ length: 23 }, (_, index) => index)
  const shuffled = shuffle(items)
  assert.deepEqual([...shuffled].sort((a, b) => a - b), items)
  assert.deepEqual(items, Array.from({ length: 23 }, (_, index) => index))
  assert.deepEqual(shuffle([1, 2, 3], () => 0), [2, 3, 1])
})

for (const places of [3, 4]) {
  test(`with ${places} places, no logo returns until all the others have been shown`, () => {
    const total = 23
    const order: number[] = []
    for (let step = 0; step < 60; step++) {
      const logos = Array.from({ length: total }, (_, index) => ({ index, ...clientLogoAt(index, { step, places, total }) }))
      const shown = logos.filter(({ state }) => state === 'shown').sort((a, b) => a.place - b.place)
      assert.deepEqual(shown.map(({ place }) => place), Array.from({ length: places }, (_, place) => place))
      order.push(...shown.map(({ index }) => index))

      // The ones that leave do so from where they were, and the next ones are already in place.
      const next = (index: number) => clientLogoAt(index, { step: step + 1, places, total })
      for (const { index, place } of shown) assert.deepEqual(next(index), { place, state: 'leaving' })
      for (const { index, place, state } of logos) {
        if (state === 'waiting' && next(index).state === 'shown') assert.equal(next(index).place, place)
      }
    }
    for (let start = 0; start + total <= order.length; start++) {
      assert.equal(new Set(order.slice(start, start + total)).size, total)
    }
  })
}

test('with no more logos than places, they all show', () => {
  assert.deepEqual([0, 1, 2].map((index) => clientLogoAt(index, { step: 0, places: 3, total: 3 }).state), ['shown', 'shown', 'shown'])
})
