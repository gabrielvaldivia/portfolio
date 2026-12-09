import { copySpread } from './notePageCurl'
import { getBookPages } from './noteReader'

type Chapter = { flow?: HTMLElement; loading: Promise<HTMLElement | null> }
const chapters = new Map<string, Chapter>()

/** Loads a neighboring note's pages, so they can show beneath a turning page before that note opens. */
export function loadChapter(slug: string) {
  const known = chapters.get(slug)
  if (known) return known.loading
  const chapter: Chapter = {
    loading: fetch(`/notes/${encodeURIComponent(slug)}`, { priority: 'low', signal: AbortSignal.timeout(10_000) })
      .then(async (response) => {
        const page = response.ok ? new DOMParser().parseFromString(await response.text(), 'text/html') : null
        const flow = page?.querySelector<HTMLElement>('.note-book-flow')
        if (!flow?.querySelector('.rich-text')) throw new Error('Note pages are missing')
        // An image on the opening page should be there when the page lifts.
        flow.querySelector('img')?.setAttribute('loading', 'eager')
        chapter.flow = document.importNode(flow, true)
        return chapter.flow
      })
      .catch(() => { chapters.delete(slug); return null }),
  }
  chapters.set(slug, chapter)
  return chapter.loading
}

export const getLoadedChapter = (slug: string) => chapters.get(slug)?.flow

/** Keeps the open note's own pages, for when the reader turns back to the note before it. */
export function rememberChapter(slug: string, live: HTMLElement) {
  if (chapters.get(slug)?.flow) return
  const flow = live.cloneNode(true) as HTMLElement
  chapters.set(slug, { flow, loading: Promise.resolve(flow) })
}

/** Counts a note's pages. With two showing, it opens on the right, after a blank page that has no number. */
export function measureBook(flow: HTMLElement) {
  const style = getComputedStyle(flow)
  const box = flow.getBoundingClientRect()
  const columns = parseInt(style.columnCount) || 1
  const lead = columns === 2 ? 1 : 0
  const contentRight = flow.querySelector('.rich-text')!.getBoundingClientRect().right - box.left
  const { step, pages, spreads } = getBookPages({ contentRight, spreadWidth: box.width, gap: parseFloat(style.columnGap) || 0, columns })
  const title = flow.querySelector('.note-page-title')?.textContent || ''
  return { step, pages: pages - lead, spreads, columns, lead, width: box.width, title }
}

/** The numbered pages showing in a spread, counted from 1. */
export function getSpreadPages({ pages, columns, lead }: { pages: number; columns: number; lead: number }, spread: number) {
  return { first: Math.max(1, spread * columns + 1 - lead), last: Math.min((spread + 1) * columns - lead, pages) }
}

type Book = ReturnType<typeof measureBook>

const labelClass = 'text-sm min-[810px]:text-[12px] tabular-nums text-text-muted'

/**
 * The small print around a page: its number and, with two showing, the author above the left page
 * and the note's title above the right. A note's first page already shows its title.
 */
export function getPageLabels({ step, pages, columns, lead, width, title }: Omit<Book, 'spreads'>, page: number) {
  const slot = page - 1 + lead
  const place = { left: slot * step / columns, width: step / columns - (step - width) }
  const labels = [{ ...place, className: `note-book-number ${labelClass}`, text: columns === 1 ? `${page} of ${pages} ${pages === 1 ? 'page' : 'pages'}` : String(page) }]
  const heading = columns === 1 || page === 1 ? '' : slot % 2 ? title : 'Gabriel Valdivia'
  if (heading) labels.push({ ...place, className: `note-book-heading ${labelClass}`, text: heading })
  return labels
}

/** Lays out a note that is not open for this window. */
function layOutChapter(host: HTMLElement, flow: HTMLElement) {
  const page = copySpread(flow, 0)
  const copy = page.firstElementChild as HTMLElement
  const root = document.createElement('div')
  root.className = 'note-curl'
  root.style.visibility = 'hidden'
  root.append(page)
  host.append(root)
  const book = measureBook(copy)
  root.remove()
  const show = (spread: number) => {
    const { first, last } = getSpreadPages(book, spread)
    for (let index = first; index <= last; index++) {
      for (const { left, width, className, text } of getPageLabels(book, index)) {
        const label = document.createElement('span')
        label.className = className
        label.style.cssText = `left: ${left}px; width: ${width}px`
        label.textContent = text
        copy.append(label)
      }
    }
    copy.style.left = `${-spread * book.step}px`
    return page
  }
  return { copy, book, show }
}

/** Whether a note ends on a left-hand page, leaving the right one free. */
export const endsOnLeft = ({ pages, columns, lead }: Pick<Book, 'pages' | 'columns' | 'lead'>) => columns === 2 && (pages + lead) % 2 === 1

/**
 * The next note's opening page, placed beside the last page of a note that ends on the left.
 * A note that is only one page long keeps its own spread, or it would never be turned to.
 */
export function copyOpeningBeside(host: HTMLElement, book: Book, following: HTMLElement) {
  if (!endsOnLeft(book)) return null
  const next = layOutChapter(host, following)
  if (next.book.spreads < 2) return null
  const page = next.show(0)
  page.style.setProperty('--spread-left', `${(book.spreads - 1) * book.step}px`)
  page.inert = true
  page.setAttribute('aria-hidden', 'true')
  return page
}

/** A spread of a note that is not open yet: its first, the one after its opening page, or its last. */
export function copyChapterSpread(host: HTMLElement, flow: HTMLElement, at: 'start' | 'second' | 'end', following?: HTMLElement) {
  const { copy, book, show } = layOutChapter(host, flow)
  const page = show(at === 'end' ? book.spreads - 1 : at === 'second' ? 1 : 0)
  const opening = at === 'end' && following ? copyOpeningBeside(host, book, following) : null
  if (opening) copy.append(opening)
  return { page, besideNext: Boolean(opening) }
}
