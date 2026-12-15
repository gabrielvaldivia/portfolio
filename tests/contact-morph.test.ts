import assert from 'node:assert/strict'
import { test } from 'node:test'
import { contactMorph, isContactDocked } from '../src/lib/contactMorph'

const pill = { top: 850, bottom: 906, width: 130 }
const card = { top: 770, bottom: 1210, width: 720, height: 440 }
const morphAt = (progress: number) => contactMorph({ card, cardRadius: 40, pill, progress })

/** The edges and radius of an inset() clip, in pixels. */
function inset(clipPath: string) {
  const match = /^inset\(([\d.]+)px ([\d.]+)px ([\d.]+)px round ([\d.]+)px\)$/.exec(clipPath)
  assert.ok(match, clipPath)
  return { top: Number(match[1]), x: Number(match[2]), bottom: Number(match[3]), radius: Number(match[4]) }
}

test('the Contact button turns into the form past one scroll point, and back a little later', () => {
  // [card top, docked before, docked after]
  for (const [top, before, after] of [
    [3000, false, false], [850, false, false], [779, false, false], [778, false, true], [-300, false, true],
    [778, true, true], [826, true, true], [827, true, false], [3000, true, false],
  ] as const) {
    assert.equal(isContactDocked(top, pill.top, before), after, `${top} ${before}`)
  }
})

test('at rest it is only ever the button or the whole form', () => {
  assert.deepEqual(morphAt(0), { clipPath: 'none', cardOpacity: 0, contentOpacity: 0, pillOpacity: 1 })
  assert.deepEqual(morphAt(1), { clipPath: 'none', cardOpacity: 1, contentOpacity: 1, pillOpacity: 0 })
})

test('in between, the form opens from the outline of the button', () => {
  const start = inset(morphAt(0.001).clipPath)
  assert.ok(Math.abs(start.top - (pill.top - card.top)) < 1, 'level with the button')
  assert.ok(Math.abs(card.width - start.x * 2 - pill.width) < 2, 'as wide as the button')
  assert.ok(Math.abs(card.bottom - start.bottom - pill.bottom) < 1, 'ends where the button does')
  assert.ok(Math.abs(start.radius - 28) < 1)

  let previous = start
  for (let progress = 0.1; progress < 1; progress += 0.1) {
    const next = inset(morphAt(progress).clipPath)
    assert.ok(next.top < previous.top && next.x < previous.x && next.bottom < previous.bottom && next.radius > previous.radius, String(progress))
    previous = next
  }
})

test('a form scrolled clear of the button is never clipped past its own edges', () => {
  // Scrolled past: the form ends above the button. Scrolled back fast: it starts below it.
  for (const top of [200, 1000]) {
    const { clipPath } = contactMorph({ card: { ...card, top, bottom: top + 440 }, cardRadius: 40, pill, progress: 0.5 })
    const edges = inset(clipPath)
    assert.ok(edges.top >= 0 && edges.bottom >= 0, clipPath)
  }
})
