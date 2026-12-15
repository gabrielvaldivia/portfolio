import assert from 'node:assert/strict'
import test from 'node:test'
import { currentBiography } from '../scripts/lib/pageContentSync'
import { lexicalToMarkdown, lexicalToPlainText } from '../src/lib/agentMarkdown'
import { getAboutPortraits } from '../src/lib/aboutBio'

test('the two bios share copy while the About version preserves the timeline link', () => {
  assert.equal(lexicalToPlainText(currentBiography()), lexicalToPlainText(currentBiography(true)))
  assert.match(lexicalToMarkdown(currentBiography(true)), /\[two decades\]\(\/timeline\)/)
  assert.doesNotMatch(lexicalToMarkdown(currentBiography()), /\]\(\/timeline\)/)
})

test('shared portraits use CMS images and fall back to the light image when dark is cleared', () => {
  const light = { url: 'https://example.com/light.jpg', alt: 'Updated light portrait' }
  const dark = { url: 'https://example.com/dark.jpg' }
  assert.deepEqual(getAboutPortraits({ image: light, imageDark: dark }), { image: light, darkImage: dark })
  assert.deepEqual(getAboutPortraits({ image: light, imageDark: null }), { image: light, darkImage: light })
})
