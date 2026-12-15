import assert from 'node:assert/strict'
import test from 'node:test'
import { getNoteHighlightText, makeHighlightAnchor, resolveHighlightAnchor } from '../src/lib/noteHighlightAnchors'
import { smartDashes, smartQuotes, withoutOrphans, withSmartPunctuation } from '../src/lib/smartPunctuation'

const text = (value: string, format = 0) => ({ type: 'text', text: value, format })
const body = (...children: unknown[]) => ({ root: { type: 'root', children: [{ type: 'paragraph', children }] } })

test('curls quotes without changing length', () => {
  for (const [input, expected] of [
    [`"Who am I?" "I'm not great."`, '“Who am I?” “I’m not great.”'],
    [`any 'how'.” — "how long?!"`, 'any ‘how’.” — “how long?!”'],
    [`the '90s, rock 'n' roll, 'til then`, 'the ’90s, rock ’n’ roll, ’til then'],
    [`"The Web 2.0" on a 13" screen`, '“The Web 2.0” on a 13" screen'],
    ['Already “curly” and it’s fine', 'Already “curly” and it’s fine'],
  ]) {
    assert.equal(smartQuotes(input), expected)
    assert.equal(smartQuotes(input).length, input.length)
    assert.equal(smartQuotes(expected), expected)
  }
})

test('joins typed dashes but leaves flags and URLs alone', () => {
  assert.equal(smartDashes('a true--albeit unhelpful -- crutch'), 'a true—albeit unhelpful — crutch')
  assert.equal(smartDashes('run it --now at https://a.com/b--c ---'), 'run it --now at https://a.com/b--c ---')
})

test('reads quotes across formatting, skips code, and leaves the source untouched', () => {
  const source = body(
    text('He said "'), text('wait', 1), { type: 'link', fields: { url: 'https://a.com' }, children: [text(`, don't`)] }, text('" and '), text(`x = "y"`, 16),
  )
  const before = structuredClone(source)
  assert.equal(getNoteHighlightText(source), 'He said “wait, don’t” and x = "y"')
  assert.deepEqual(source, before)
  assert.deepEqual(withSmartPunctuation(withSmartPunctuation(source)), withSmartPunctuation(source))
})

test('highlights saved with straight punctuation still resolve', () => {
  const raw = `It's a true--albeit "safe" idea. Don't stop. Again: it's fine. Don't stop. The end.`
  const rendered = getNoteHighlightText(body(text(raw)))
  const resolve = (exact: string, start = raw.indexOf(exact)) => (
    resolveHighlightAnchor(rendered, makeHighlightAnchor(raw, start, start + exact.length))
  )
  assert.equal(resolve(`true--albeit "safe" idea`)?.exact, 'true—albeit “safe” idea')
  // Repeated passages still need matching context.
  assert.equal(resolve(`Don't stop.`, raw.lastIndexOf(`Don't stop.`))?.start, rendered.lastIndexOf('Don’t stop.'))
  assert.equal(resolve(`Don't stop.`)?.start, rendered.indexOf('Don’t stop.'))
})

test('joins the last two words of each paragraph, even across links and trailing spaces', () => {
  const link = { type: 'link', children: [text('the ground')] }
  const source = body(text('Startups getting off '), link, text('.  '))
  const before = structuredClone(source)
  const [first, linked, last] = withoutOrphans(source).root.children[0].children as { text?: string; children?: { text: string }[] }[]
  assert.deepEqual([first.text, linked.children?.[0].text, last.text], ['Startups getting off ', 'the\u00a0ground', '.  '])
  assert.deepEqual(source, before)
  assert.deepEqual(withoutOrphans(body(text('what he '), text('learned'))), body(text('what he\u00a0'), text('learned')))
  assert.deepEqual(withoutOrphans(body(text('Sigh'))), body(text('Sigh')))
})
