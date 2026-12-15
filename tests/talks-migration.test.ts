import assert from 'node:assert/strict'
import test from 'node:test'
import { addEntries, removeEntries, type Section } from '../src/migrations/20261216_040000_restore_talks_and_interviews'
import { addTalk, removeTalk } from '../src/migrations/20261216_050000_add_tokyo_design_forum'

const before: Section[] = [
  { id: 'bio', blockType: 'aboutBioSection' },
  { id: 'talks', blockType: 'aboutTalksSection', talks: [
    { id: 't1', title: 'Designing At The Speed of Startups', event: 'Config', year: '2025', thumbnail: 1, location: null },
    { id: 't2', title: 'Designing Beyond The Screen', event: 'JAM Conf', year: '2017', location: null },
  ] },
  { id: 'interviews', blockType: 'aboutInterviewsSection', interviews: [{ id: 'i1', title: 'Filling the Design Void', event: 'Full Stack Whatever', year: '2024' }] },
]

test('the talks migration adds the missing entries newest first, keeps the rest, and can be undone', () => {
  const after = addEntries(before)
  assert.deepEqual(after[0], before[0])
  assert.deepEqual(after[1].talks?.map((talk) => `${talk.year} ${talk.event}`), [
    '2025 Config', '2019 UXU APAC', '2019 Awwwards Conference', '2018 Epicurrence Summer Revival', '2018 Re:publica',
    '2017 JAM Conf', '2017 MirrorConf', '2017 UX World', '2017 Vectors Conference', '2017 Valiocon',
  ])
  assert.deepEqual(after[1].talks?.[0], { id: 't1', title: 'Designing At The Speed of Startups', event: 'Config', year: '2025', thumbnail: 1, location: 'San Francisco, CA' })
  assert.ok(after[1].talks?.every((talk) => talk.location))
  assert.equal(after[2].interviews?.length, 9)
  assert.deepEqual(after[2].interviews?.[0], before[2].interviews?.[0])
  assert.deepEqual(addEntries(after), after)
  assert.deepEqual(removeEntries(after), before)
})

test('the Tokyo Design Forum migration adds one talk first, only once, and can be undone', () => {
  const after = addTalk(before)
  assert.deepEqual(after[1].talks?.map((talk) => `${talk.year} ${talk.event}`), ['2026 Tokyo Design Forum', '2025 Config', '2017 JAM Conf'])
  assert.deepEqual([after[0], after[2]], [before[0], before[2]])
  assert.deepEqual(addTalk(after), after)
  assert.deepEqual(removeTalk(after), before)
})
