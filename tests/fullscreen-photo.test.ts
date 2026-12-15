import assert from 'node:assert/strict'
import test from 'node:test'
import { fullscreenPhotoFrame, screenBleed } from '../src/lib/fullscreenPhoto'

const iPhone = (version: string) => `Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/${version} Mobile/15E148 Safari/604.1`
const none = { top: 0, right: 0, bottom: 0, left: 0 }
const frame = (overrides = {}) => fullscreenPhotoFrame({
  thumbnail: { left: 20, top: 100, width: 360, height: 270 },
  thumbnailOffset: 30,
  radius: 12,
  viewport: { width: 400, height: 800 },
  scroll: { x: 0, y: 1000 },
  bleed: none,
  aspectRatio: 5 / 6,
  focus: { x: 0.5, y: 0.3 },
  ...overrides,
})

test('reaches behind the bars of iPhone Safari only', () => {
  assert.deepEqual(screenBleed(iPhone('27.2'), { width: 402, height: 714 }, { width: 402, height: 874 }), { top: 120, right: 0, bottom: 160, left: 0 })
  assert.deepEqual(screenBleed(iPhone('18.6'), { width: 402, height: 714 }, { width: 402, height: 874 }), none)
  assert.deepEqual(screenBleed('Chrome', { width: 412, height: 780 }, { width: 412, height: 915 }), none)
})

test('reaches both sides when the iPhone is held sideways', () => {
  assert.deepEqual(screenBleed(iPhone('27.2'), { width: 750, height: 340 }, { width: 402, height: 874 }), { top: 62, right: 124, bottom: 62, left: 124 })
})

test('the photo covers the whole layer, whatever its shape', () => {
  for (const viewport of [{ width: 400, height: 800 }, { width: 750, height: 340 }, { width: 320, height: 320 }]) {
    const { layer, photo } = frame({ viewport, bleed: { top: 60, right: 10, bottom: 90, left: 0 } })
    assert.ok(photo.left <= 0 && photo.top <= 0)
    assert.ok(photo.left + photo.width >= layer.width - 0.01 && photo.top + photo.height >= layer.height - 0.01)
  }
})

test('starts exactly over the thumbnail', () => {
  const bleed = { top: 60, right: 0, bottom: 90, left: 0 }
  const { layer, photo, clipPath, transform } = frame({ bleed })
  assert.equal(layer.top, 940)
  assert.equal(clipPath, 'inset(160px 20px 520px 20px round 12px)')
  const [x, y, scale] = transform.match(/-?[\d.]+/g)!.map(Number)
  // A 360px wide, 432px tall photo, centered in the thumbnail and moved down 30px.
  assert.ok(Math.abs(photo.width * scale - 360) < 0.01)
  assert.ok(Math.abs(photo.left + x - 20) < 0.01)
  assert.ok(Math.abs(photo.top + y - (160 + (270 - 432) / 2 + 30)) < 0.01)
})
