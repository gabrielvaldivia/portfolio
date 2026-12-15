import { getLinkedImage } from './richTextImages'

type LexicalNode = {
  type?: string
  text?: string
  format?: unknown
  fields?: { url?: string }
  root?: LexicalNode
  children?: LexicalNode[]
}

const CODE_FORMAT = 16
const LEADING_ELISION = /^(?:em|til|tis|twas|cause|n|round|\d0s)(?![\p{L}\p{N}])/iu

/** Two typed hyphens joining words, but not command flags or URLs. */
export function smartDashes(text: string) {
  return text.replace(/\S+|\s+/gu, (token) => (
    token.includes('://') ? token
      : token === '--' ? '—'
        : token.replace(/(?<=[^\s-])--(?=[^\s-])/gu, '—')
  ))
}

/** Curl each straight quote in place. The length never changes, so offsets stay valid. */
export function smartQuotes(text: string) {
  let result = ''
  let doubleOpen = false
  for (let i = 0; i < text.length; i++) {
    const character = text[i]
    const before = result.at(-1) || ''
    const after = text[i + 1] || ''
    if (character === '“') doubleOpen = true
    if (character === '”') doubleOpen = false
    if (character !== '"' && character !== "'") { result += character; continue }

    const opens = (!before || /[\s([{<“‘—–\-/]/u.test(before)) && Boolean(after) && !/\s/u.test(after)
    if (character === "'") {
      // A digit before a lone mark is a measurement such as 5'10", not a quote.
      if (/\d/u.test(before) && /\d/u.test(after)) result += character
      else result += opens && !LEADING_ELISION.test(text.slice(i + 1)) ? '‘' : '’'
    } else if (opens) {
      result += '“'
      doubleOpen = true
    } else if (/\d/u.test(before) && !doubleOpen) {
      result += character
    } else {
      result += '”'
      doubleOpen = false
    }
  }
  return result
}

/**
 * Typeset a note's punctuation for display without changing the stored text.
 * Quotes are read across a whole block, so a quotation can start in one link or
 * bold run and end in another. Inline code keeps exactly what was typed.
 */
export function withSmartPunctuation<T>(data: T): T {
  if (!data || typeof data !== 'object') return data
  const copy = structuredClone(data)
  let run: LexicalNode[] = []

  const flush = () => {
    const texts = run.map((node) => node.text || '')
    const curled = smartQuotes(texts.join(''))
    let offset = 0
    run.forEach((node, index) => {
      const { length } = texts[index]
      if (!isCode(node) && node.type === 'text') node.text = smartDashes(curled.slice(offset, offset + length))
      offset += length
    })
    run = []
  }

  const visit = (node: LexicalNode) => {
    if (node.type === 'text') { run.push(node); return }
    if (node.type === 'linebreak' || node.type === 'tab') { run.push({ type: node.type, text: '\n' }); return }
    if (node.type === 'code' || node.type === 'block') { flush(); return }
    if (node.type === 'link' || node.type === 'autolink') {
      if (!getLinkedImage(node.fields?.url || '', node)) node.children?.forEach(visit)
      return
    }
    flush()
    node.children?.forEach(visit)
    flush()
  }

  const source = copy as LexicalNode
  visit(source.root || source)
  return copy
}

/** Join the last two words of each paragraph, for display, so its last line never holds one word. Other lines break as usual. */
export function withoutOrphans<T>(data: T): T {
  if (!data || typeof data !== 'object') return data
  const copy = structuredClone(data)
  const textNodes = (node: LexicalNode): LexicalNode[] => (node.type === 'text' ? [node] : (node.children || []).flatMap(textNodes))

  for (const block of (copy as LexicalNode).root?.children || []) {
    if (block.type !== 'paragraph') continue
    const nodes = textNodes(block)
    let offset = nodes.map((node) => node.text || '').join('').search(/\s\S+\s*$/u)
    if (offset < 0) continue
    for (const node of nodes) {
      const text = node.text || ''
      if (offset < text.length) { node.text = `${text.slice(0, offset)}\u00a0${text.slice(offset + 1)}`; break }
      offset -= text.length
    }
  }
  return copy
}

function isCode(node: LexicalNode) {
  return typeof node.format === 'number' && (node.format & CODE_FORMAT) !== 0
}
