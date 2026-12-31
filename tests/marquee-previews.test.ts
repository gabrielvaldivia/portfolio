import assert from 'node:assert/strict'
import test from 'node:test'
import { getMarqueePreview } from '../src/lib/marqueePreviews'

const entries = {
  'https://media.example/a (1).png': { image: 'one.webp' },
  'https://media.example/clip.mp4': { image: 'two.webp', video: 'two.mp4' },
}

test('previews sit beside the original in storage', () => {
  assert.deepEqual(getMarqueePreview('https://media.example/a (1).png', entries), { image: 'https://media.example/marquee/one.webp' })
  assert.deepEqual(getMarqueePreview('https://media.example/clip.mp4', entries), {
    image: 'https://media.example/marquee/two.webp', video: 'https://media.example/marquee/two.mp4',
  })
})

test('work without a preview shows its original', () => {
  assert.equal(getMarqueePreview('https://media.example/new.png', entries), undefined)
  assert.equal(getMarqueePreview('/local.png', { '/local.png': { image: 'x.webp' } }), undefined)
})
