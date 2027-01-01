import assert from 'node:assert/strict'
import test from 'node:test'
import { anchorZoom, clampZoom, glideZoom, panZoomBy, resistScale } from '../src/lib/lightboxZoom'

const viewport = { width: 400, height: 800 }
const content = { width: 400, height: 200 }

test('a zoom rests between the fitted view and the maximum, inside its edges', () => {
  assert.deepEqual(clampZoom({ x: 50, y: 50, scale: 0.7 }, content, viewport), { x: 0, y: 0, scale: 1 })
  assert.deepEqual(clampZoom({ x: 900, y: 90, scale: 2 }, content, viewport), { x: 200, y: 0, scale: 2 })
  assert.equal(clampZoom({ x: 0, y: 0, scale: 50 }, content, viewport).scale, 6)
})

test('a very wide item can still zoom far enough to fill the screen', () => {
  assert.equal(clampZoom({ x: 0, y: 0, scale: 50 }, { width: 400, height: 80 }, viewport).scale, 10)
})

test('pinching past a limit meets resistance', () => {
  assert.equal(resistScale(3, content, viewport), 3)
  const small = resistScale(0.5, content, viewport)
  assert.ok(small > 0.5 && small < 1)
  const large = resistScale(12, content, viewport)
  assert.ok(large > 6 && large < 12)
})

test('the point under the fingers stays under them as they spread and move', () => {
  const from = { x: 300, y: 500 }
  const to = { x: 260, y: 450 }
  const start = { x: 10, y: -20, scale: 1.5 }
  const next = anchorZoom(start, 3, from, to, viewport)
  const local = (values: typeof start, point: typeof from) => ({
    x: (point.x - 200 - values.x) / values.scale,
    y: (point.y - 400 - values.y) / values.scale,
  })
  assert.deepEqual(local(next, to), local(start, from))
})

test('panning follows the finger, drags at an edge, and glides on release', () => {
  const zoomed = { x: 0, y: 0, scale: 3 }
  assert.equal(panZoomBy(zoomed, { x: 30, y: 0 }, content, viewport).x, 30)
  const atEdge = { x: 400, y: 0, scale: 3 }
  assert.ok(panZoomBy(atEdge, { x: 30, y: 0 }, content, viewport).x < 430)
  assert.equal(panZoomBy(atEdge, { x: -30, y: 0 }, content, viewport).x, 370)
  assert.equal(glideZoom(zoomed, { x: 1000, y: 0 }).x, 150)
})
