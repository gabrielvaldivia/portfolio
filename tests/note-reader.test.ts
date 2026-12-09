import assert from 'node:assert/strict'
import test from 'node:test'
import { runInNewContext } from 'node:vm'
import {
  applyNoteReader, defaultNoteReader, getAdjacentChapters, getBookPages, noteReaderScript, parseNoteReader,
} from '../src/lib/noteReader'
import { endsOnLeft, getPageLabels } from '../src/lib/noteChapterPages'
import { getFold } from '../src/lib/notePageCurl'

function root() {
  const styles: Record<string, string> = {}
  return { dataset: {} as Record<string, string>, styles, style: { setProperty: (key: string, value: string) => { styles[key] = value } } }
}

test('falls back to defaults for missing or damaged reading settings', () => {
  for (const value of [null, '', '{', 'null', '[]', '{"font":"comic","size":900,"layout":"cube"}', '{"size":"120"}']) {
    assert.deepEqual(parseNoteReader(value), defaultNoteReader)
  }
  assert.deepEqual(parseNoteReader('{"font":"serif","size":130,"layout":"book"}'), { font: 'serif', size: 130, layout: 'book' })
})

test('the head script applies the same settings as the app', () => {
  for (const value of ['{"font":"typewriter","size":85,"layout":"book"}', '{"font":"mono","size":160,"layout":"scroll"}', '{"font":"comic","size":900}', '{', null]) {
    const early = root()
    runInNewContext(noteReaderScript, { document: { documentElement: early }, localStorage: { getItem: () => value } })
    const app = root()
    applyNoteReader(app as unknown as HTMLElement, parseNoteReader(value))
    assert.equal(early.dataset.noteFont || 'sans', app.dataset.noteFont)
    assert.equal(early.dataset.noteLayout || 'scroll', app.dataset.noteLayout)
    assert.equal(early.styles['--note-scale'] || '1', app.styles['--note-scale'])
  }
})

test('counts pages and spreads from column geometry', () => {
  const spread = { spreadWidth: 1200, gap: 100, columns: 2 }
  assert.deepEqual(getBookPages({ ...spread, contentRight: 0 }), { step: 1300, pages: 1, spreads: 1 })
  assert.deepEqual(getBookPages({ ...spread, contentRight: 550 }), { step: 1300, pages: 1, spreads: 1 })
  assert.deepEqual(getBookPages({ ...spread, contentRight: 1200 }), { step: 1300, pages: 2, spreads: 1 })
  assert.deepEqual(getBookPages({ ...spread, contentRight: 1850 }), { step: 1300, pages: 3, spreads: 2 })
  assert.deepEqual(getBookPages({ spreadWidth: 335, gap: 40, columns: 1, contentRight: 710 }), { step: 375, pages: 2, spreads: 2 })
})

test('finds the notes either side of a chapter', () => {
  const chapters = ['a', 'b', 'c'].map((slug) => ({ slug, title: slug }))
  assert.deepEqual(getAdjacentChapters(chapters, 'b'), { previous: chapters[0], next: chapters[2] })
  assert.deepEqual(getAdjacentChapters(chapters, 'a'), { previous: null, next: chapters[1] })
  assert.deepEqual(getAdjacentChapters(chapters, 'c'), { previous: chapters[1], next: null })
  assert.deepEqual(getAdjacentChapters(chapters, 'draft'), { previous: null, next: null })
})

test('a turning page folds from where it is held and stays bound at the spine', () => {
  const page = { spine: 684, width: 1440, height: 900 }
  const ends = (progress: number, from: number, y = from) => {
    const fold = getFold({ ...page, progress, grip: { from, y } })
    return { top: fold.x + fold.y * Math.tan(fold.angle), bottom: fold.x - (page.height - fold.y) * Math.tan(fold.angle), slant: Math.tan(fold.angle) }
  }
  const near = (actual: number, expected: number) => assert.ok(Math.abs(actual - expected) < 0.001, `${actual} is not ${expected}`)
  for (const from of [0, 200, 450, 700, 900]) {
    // Flat at the start, and flat on the other side at the end.
    for (const end of ['top', 'bottom'] as const) {
      near(ends(0, from)[end], page.width)
      near(ends(1, from)[end], page.spine)
    }
    for (const y of [-50, 0, from, 450, 900, 950]) {
      for (let progress = 0; progress <= 1; progress += 0.05) {
        const { top, bottom } = ends(progress, from, y)
        assert.ok(Math.min(top, bottom) >= page.spine - 0.001, `${from} to ${y} at ${progress} tears the page`)
      }
    }
  }
  // Held in the middle it folds straight; near a corner, that corner leads.
  near(ends(0.3, 450).slant, 0)
  assert.ok(ends(0.3, 850).bottom < ends(0.3, 850).top)
  assert.ok(ends(0.3, 50).top < ends(0.3, 50).bottom)
  // Pulling the bottom corner up tilts the fold further.
  assert.ok(ends(0.3, 850, 600).slant > ends(0.3, 850).slant)
  // The edge of the page stays under the finger.
  for (const [from, y] of [[450, 450], [850, 600], [100, 200]]) {
    const { x, y: middle, angle } = getFold({ ...page, progress: 0.3, grip: { from, y } })
    const edge = page.width - 2 * (page.width - page.spine) * 0.3
    const normal = [Math.cos(angle), Math.sin(angle)]
    const distance = (edge - x) * normal[0] + (y - middle) * normal[1]
    near(edge - 2 * distance * normal[0], page.width)
  }
})

test('the next note starts beside one that ends on a left-hand page', () => {
  assert.equal(endsOnLeft({ pages: 12, columns: 2, lead: 1 }), true)
  assert.equal(endsOnLeft({ pages: 11, columns: 2, lead: 1 }), false)
  assert.equal(endsOnLeft({ pages: 12, columns: 1, lead: 0 }), false)
})

test('two-page spreads name the author on the left and the note on the right, except on its first page', () => {
  const book = { step: 1000, pages: 4, columns: 2, lead: 1, width: 900, title: 'A note' }
  const texts = (page: number) => getPageLabels(book, page).map(({ text }) => text)
  assert.deepEqual(texts(1), ['1'])
  assert.deepEqual(texts(2), ['2', 'Gabriel Valdivia'])
  assert.deepEqual(texts(3), ['3', 'A note'])
  assert.deepEqual(getPageLabels({ ...book, columns: 1, lead: 0 }, 2).map(({ text }) => text), ['2 of 4 pages'])
})
