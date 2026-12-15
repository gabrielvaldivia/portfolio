import assert from 'node:assert/strict'
import test from 'node:test'
import { contactLinks } from '../src/lib/socialLinks'

test("Home lists Email, X/Twitter and LinkedIn in that order, whatever order the footer's links are in", () => {
  assert.deepEqual(contactLinks([
    { platform: 'LinkedIn', url: 'https://linkedin.com/in/example' },
    { platform: 'Substack', url: 'https://example.substack.com' },
    { platform: 'email', url: 'hello@example.com' },
    { platform: 'X', url: 'https://x.com/example' },
  ]), [
    { label: 'Email', href: 'mailto:hello@example.com', external: false },
    { label: 'X/Twitter', href: 'https://x.com/example', external: true },
    { label: 'LinkedIn', href: 'https://linkedin.com/in/example', external: true },
  ])
  assert.deepEqual(contactLinks([{ platform: 'email', url: 'mailto:hello@example.com' }, { platform: 'x', url: null }]), [
    { label: 'Email', href: 'mailto:hello@example.com', external: false },
  ])
})
