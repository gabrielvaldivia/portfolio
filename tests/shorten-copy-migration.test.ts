import assert from 'node:assert/strict'
import test from 'node:test'
import { restoreAbout, trimAbout, type Section } from '../src/migrations/20261216_000000_shorten_copy'

const text = (value: string) => ({ type: 'text', text: value, format: 0 })
const link = (label: string, url: string) => ({ type: 'link', fields: { url }, children: [text(label)] })
const root = (...paragraphs: Record<string, unknown>[][]) => ({ type: 'root', children: paragraphs.map((children) => ({ type: 'paragraph', children })) })

const full = root(
  [text('He writes '), link('notes', '/notes'), text(' about design, and he is named on eight patents along the way. He is drawn to products whose benefit is easy to explain to a neighbor.')],
  [text('He was born in Fomento, Cuba, studied graphic design in Costa Rica, and landed his first West Coast interview by giving himself a California phone number. He still can’t stop building '), link('side projects', '/playground'), text('.')],
)
const trimmed = root(
  [text('He writes '), link('notes', '/notes'), text(' about design, and he is named on eight patents along the way.')],
  [text('He still can’t stop building '), link('side projects', '/playground'), text('.')],
)

const about = (bio: Record<string, unknown>, talk: string, interview: string): Section[] => [
  { id: 'bio', blockType: 'aboutBioSection', bio: { root: bio } },
  { id: 'talks', blockType: 'aboutTalksSection', talks: [{ id: 't1', title: talk, event: 'Front Conference' }, { id: 't2', title: 'Another talk' }] },
  { id: 'interviews', blockType: 'aboutInterviewsSection', interviews: [{ id: 'i1', title: interview }] },
]
const before = about(full, 'Private By Default: Ethically Personalized Digital Products', 'Episode 47 — Filling the Design Void')
const after = about(trimmed, 'Ethically Personalized Digital Products', 'Filling the Design Void')

test('the About migration drops two sentences, shortens two titles, and can be undone', () => {
  assert.deepEqual(trimAbout(before), after)
  assert.deepEqual(trimAbout(after), after)
  assert.deepEqual(restoreAbout(after), before)
})

test('the About migration leaves edited text alone', () => {
  const edited = about(root([text('He was born in Cuba.')]), 'Private By Default', 'Episode 47')
  assert.deepEqual(trimAbout(edited), edited)
})
