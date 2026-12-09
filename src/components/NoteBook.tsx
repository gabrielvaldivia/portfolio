'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useRouter } from 'next/navigation'
import { animate } from 'motion/react'
import { clearBookEntry, getBookEntry, setBookEntry, useNoteReader } from '@/components/useNoteReader'
import { copySpread, createPageCurl, type Grip, type PageCurl } from '@/lib/notePageCurl'
import { copyChapterSpread, copyOpeningBeside, getLoadedChapter, getPageNumber, getSpreadPages, loadChapter, measureBook, pageNumberClass, rememberChapter } from '@/lib/noteChapterPages'
import { getAdjacentChapters, type NoteChapter } from '@/lib/noteReader'
import { firstTextIn } from '@/lib/noteReaderPosition'

type Direction = 1 | -1
type Turn = {
  direction: Direction
  from: number
  to: number
  /** The neighboring note this page turns to, past the first or last page. */
  chapter?: NoteChapter
  at?: 'start' | 'second' | 'end'
  /** Missing when the reader prefers reduced motion. */
  curl: PageCurl | null
  progress: number
  grip: Grip
  /** Set once the page is let go: whether it turns or falls back. */
  turning?: boolean
  animation?: ReturnType<typeof animate>
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Kept across notes, so trackpad momentum from one does not turn pages in the next.
let lastWheel = 0
let lastWheelTurn = 0

type NoteBookProps = { chapters: NoteChapter[]; slug: string }

/** Lays the note out as pages, with every other note as a chapter. The article's own DOM is reused. */
export function NoteBook(props: NoteBookProps) {
  return useNoteReader().layout === 'book' ? <Book {...props} /> : null
}

function Book({ chapters, slug }: NoteBookProps) {
  const router = useRouter()
  const { font } = useNoteReader()
  const { previous, next } = getAdjacentChapters(chapters, slug)
  const hostRef = useRef<HTMLDivElement>(null)
  const scrollerRef = useRef<HTMLElement | null>(null)
  const [flow, setFlow] = useState<HTMLElement | null>(null)
  const [book, setBook] = useState({ step: 0, pages: 1, spreads: 1, columns: 1, lead: 0, width: 0 })
  const [spread, setSpread] = useState(0)
  const bookRef = useRef(book)
  // Where a turn is heading, so quick presses add up while a page is still sliding.
  const targetRef = useRef(0)
  const placeRef = useRef<Range | 'start' | 'end' | number>('start')
  // Re-reading the place after each resize would drift towards the start.
  const restoredRef = useRef<number | null>(null)
  const leavingRef = useRef(false)
  // The next note's opening page is showing beside this note's last page.
  const besideNextRef = useRef(false)
  // This note's opening page was read beside the end of the previous note.
  const besidePreviousRef = useRef(false)
  const turnRef = useRef<Turn | null>(null)
  const curlRef = useRef<HTMLDivElement>(null)

  const spreadOf = useCallback((range: Range) => {
    const content = scrollerRef.current?.querySelector('.note-book-flow')
    const rect = range.getBoundingClientRect()
    if (!content || !bookRef.current.step || !rect.height) return 0
    const left = rect.left - content.getBoundingClientRect().left
    return Math.floor((left + 1) / bookRef.current.step)
  }, [])

  /** Remember the first words on this page, so they stay visible when the layout changes. */
  const keepPlace = useCallback((index: number) => {
    const scroller = scrollerRef.current
    targetRef.current = index
    if (!scroller || index === restoredRef.current) return
    restoredRef.current = null
    const body = scroller.querySelector('.rich-text')
    placeRef.current = index === 0 ? 'start' : body && firstTextIn(body, scroller.getBoundingClientRect()) || index
  }, [])

  /** Puts the page down at once, wherever it is in the turn. */
  const stopTurn = useCallback(() => {
    const turn = turnRef.current
    if (!turn) return
    turnRef.current = null
    turn.animation?.stop()
    if (turn.chapter && turn.turning) {
      // The turned page stays on screen until the note it shows has opened in its place.
      turn.curl?.set(turn.direction > 0 ? 1 : 0, turn.grip)
      leavingRef.current = true
      setBookEntry({ slug: turn.chapter.slug, at: turn.at || 'start' })
      router.push(`/notes/${turn.chapter.slug}`)
      return
    }
    const index = turn.turning ? turn.to : turn.from
    scrollerRef.current?.scrollTo({ left: index * bookRef.current.step, behavior: 'instant' })
    turn.curl?.remove()
    setSpread(index)
    keepPlace(index)
  }, [keepPlace, router])

  const moveTurn = useCallback((turn: Turn, progress: number, y = turn.grip.y) => {
    turn.progress = Math.max(0, Math.min(1, progress))
    turn.grip.y = y
    turn.curl?.set(turn.progress, turn.grip)
  }, [])

  const releaseTurn = useCallback((turn: Turn, turning: boolean) => {
    if (turnRef.current !== turn) return
    turn.turning = turning
    const index = turning ? turn.to : turn.from
    targetRef.current = index
    // An image loading mid-turn must not pull the reader back.
    placeRef.current = index
    restoredRef.current = null
    setSpread(index)
    if (!turn.curl) { stopTurn(); return }
    const end = (turn.direction > 0) === turning ? 1 : 0
    const start = turn.progress
    const { from, y } = turn.grip
    turn.animation = animate(start, end, {
      duration: 0.25 + 0.45 * Math.abs(end - start),
      // A page already moving keeps its speed; one at rest has to be lifted first.
      ease: start === 0 || start === 1 ? [0.45, 0.05, 0.25, 1] : [0.2, 0.6, 0.3, 1],
      onUpdate: (value) => {
        // Let go, the edge drifts back to the height it was picked up at.
        const left = start === end ? 0 : (end - value) / (end - start)
        moveTurn(turn, value, from + (y - from) * left)
      },
      onComplete: () => { if (turnRef.current === turn) stopTurn() },
    })
  }, [moveTurn, stopTurn])

  /** Where the sheet is bound: between the two pages, or the window's left edge. */
  const getSpine = useCallback(() => {
    const { columns, width } = bookRef.current
    const left = scrollerRef.current?.querySelector<HTMLElement>('.note-book-flow')?.offsetLeft || 0
    return columns === 2 ? left + width / 2 : 0
  }, [])

  const startTurn = useCallback((direction: Direction, height = window.innerHeight * 0.85) => {
    stopTurn()
    const scroller = scrollerRef.current
    const host = curlRef.current
    const content = scroller?.querySelector<HTMLElement>('.note-book-flow')
    const { columns, spreads, step } = bookRef.current
    const from = targetRef.current
    const to = from + direction
    if (!scroller || !host || !content || !step || leavingRef.current) return null
    const start = { progress: direction > 0 ? 0 : 1, grip: { from: height, y: height } }
    const pastEnd = to < 0 || to >= spreads
    // The opening page was already turned from once, beside the previous note, so go straight back there.
    const maybeBeside = direction < 0 && from === 1 && columns === 2 && besidePreviousRef.current
    if (pastEnd || maybeBeside) {
      const chapter = direction > 0 ? next : previous
      const pages = chapter && getLoadedChapter(chapter.slug)
      const at = direction < 0 ? 'end' : besideNextRef.current ? 'second' : 'start'
      const opening = pages && copyChapterSpread(host, pages, at, direction < 0 ? getLoadedChapter(slug) : undefined)
      if (pastEnd && !opening) return null
      if (chapter && opening && (pastEnd || opening.besideNext)) {
        const turn: Turn = { direction, from, to: from, chapter, at, curl: null, ...start }
        if (!reducedMotion()) {
          const current = copySpread(content, from * step)
          turn.curl = createPageCurl(direction > 0
            ? { host, front: current, back: columns === 2 ? opening.page.cloneNode(true) as HTMLElement : undefined, under: opening.page, spine: getSpine() }
            : { host, front: opening.page, back: columns === 2 ? current : undefined, spine: getSpine() })
          turn.curl.set(turn.progress, turn.grip)
        }
        turnRef.current = turn
        return turn
      }
    }
    const turn: Turn = { direction, from, to, curl: null, ...start }
    if (!reducedMotion()) {
      // Turning back is the same curl in reverse, so the later spread always lies underneath.
      const earlier = Math.min(from, to)
      turn.curl = createPageCurl({
        host,
        front: copySpread(content, earlier * step),
        back: columns === 2 ? copySpread(content, (earlier + 1) * step) : undefined,
        spine: getSpine(),
      })
      turn.curl.set(turn.progress, turn.grip)
      scroller.scrollTo({ left: (earlier + 1) * step, behavior: 'instant' })
    }
    turnRef.current = turn
    return turn
  }, [getSpine, next, previous, slug, stopTurn])

  const showSpread = useCallback((index: number) => {
    const scroller = scrollerRef.current
    if (!scroller) return
    stopTurn()
    const { spreads, step } = bookRef.current
    const target = Math.max(0, Math.min(index, spreads - 1))
    targetRef.current = target
    setSpread(target)
    scroller.scrollTo({ left: target * step, behavior: 'instant' })
  }, [stopTurn])

  const measure = useCallback(() => {
    const scroller = scrollerRef.current
    const content = scroller?.querySelector<HTMLElement>('.note-book-flow')
    if (!content?.querySelector('.rich-text')) return
    const next = measureBook(content)
    const current = bookRef.current
    if (next.step === current.step && next.pages === current.pages && next.columns === current.columns && next.width === current.width) return
    bookRef.current = next
    setBook(next)
  }, [])

  useLayoutEffect(() => {
    const scroller = hostRef.current?.closest('.note-page')?.querySelector<HTMLElement>('.note-book-scroller')
    if (!scroller) return
    scrollerRef.current = scroller
    // Safari on iPhone can keep the window partly scrolled, which pushes the pages up.
    window.scrollTo({ top: 0, behavior: 'instant' })
    const entry = getBookEntry(slug)
    besidePreviousRef.current = entry === 'second'
    placeRef.current = entry === 'second' ? 1 : entry
    const content = scroller.querySelector<HTMLElement>('.note-book-flow')
    if (content) rememberChapter(slug, content)
    setFlow(content)
    const opened = setTimeout(() => clearBookEntry(slug))
    return () => clearTimeout(opened)
  }, [slug])

  useLayoutEffect(() => { if (flow) measure() }, [flow, font, measure])

  // A note that ends on the left leaves the right page free, so the next one starts there.
  useLayoutEffect(() => {
    if (!flow || !book.step || !next) return
    let opening: HTMLElement | null = null
    let closed = false
    const show = () => {
      const following = getLoadedChapter(next.slug)
      if (closed || !following || !curlRef.current) return
      opening = copyOpeningBeside(curlRef.current, book, following)
      if (opening) flow.append(opening)
      besideNextRef.current = Boolean(opening)
    }
    if (getLoadedChapter(next.slug)) show()
    else void loadChapter(next.slug).then(show)
    return () => {
      closed = true
      opening?.remove()
      besideNextRef.current = false
    }
  }, [book, flow, font, next])

  // The page markers rendered from `book` make the last spread reachable, so
  // restore the reader's place only after they commit.
  useLayoutEffect(() => {
    if (!book.step) return
    const place = placeRef.current
    showSpread(place === 'start' ? 0 : place === 'end' ? book.spreads - 1 : typeof place === 'number' ? place : spreadOf(place))
    restoredRef.current = targetRef.current
  }, [book, showSpread, spreadOf])

  useEffect(() => {
    const scroller = scrollerRef.current
    if (!scroller || !flow) return
    let settle: ReturnType<typeof setTimeout>
    const onScroll = () => {
      if (!bookRef.current.step || turnRef.current) return
      const visibleSpread = () => Math.round(scroller.scrollLeft / bookRef.current.step)
      setSpread(visibleSpread())
      clearTimeout(settle)
      settle = setTimeout(() => {
        if (turnRef.current) return
        // Focus and find-in-page can stop between pages. Scroll snapping would fix that too, but
        // Safari snaps back to the old page after a jump.
        const left = visibleSpread() * bookRef.current.step
        if (Math.abs(scroller.scrollLeft - left) > 1) scroller.scrollTo({ left, behavior: 'instant' })
        keepPlace(visibleSpread())
      }, 160)
    }
    scroller.addEventListener('scroll', onScroll, { passive: true })
    // Fonts and images can change the page count after the first layout.
    const observer = new ResizeObserver(measure)
    observer.observe(scroller)
    document.fonts.addEventListener('loadingdone', measure)
    scroller.addEventListener('load', measure, true)
    return () => {
      clearTimeout(settle)
      turnRef.current?.animation?.stop()
      turnRef.current?.curl?.remove()
      turnRef.current = null
      scroller.removeEventListener('scroll', onScroll)
      observer.disconnect()
      document.fonts.removeEventListener('loadingdone', measure)
      scroller.removeEventListener('load', measure, true)
    }
  }, [flow, keepPlace, measure])

  const goTo = useCallback((index: number) => {
    placeRef.current = index
    restoredRef.current = null
    showSpread(index)
  }, [showSpread])

  const turn = useCallback((direction: Direction) => {
    // A press during a turn puts that page down first, so quick presses add up.
    const started = startTurn(direction)
    if (started) { releaseTurn(started, true); return }
    const chapter = direction > 0 ? next : previous
    if (!chapter || leavingRef.current) return
    // The neighboring note is still loading. Turn to it when it arrives, or open it plainly if it can't.
    leavingRef.current = true
    void loadChapter(chapter.slug).then(() => {
      if (!hostRef.current) return
      leavingRef.current = false
      const ready = startTurn(direction)
      if (ready) { releaseTurn(ready, true); return }
      leavingRef.current = true
      setBookEntry({ slug: chapter.slug, at: direction > 0 ? 'start' : 'end' })
      router.push(`/notes/${chapter.slug}`)
    })
  }, [next, previous, releaseTurn, router, startTurn])

  useEffect(() => {
    for (const chapter of [next, previous]) {
      if (!chapter) continue
      router.prefetch(`/notes/${chapter.slug}`)
      void loadChapter(chapter.slug)
    }
  }, [next, previous, router])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return
      const target = event.target instanceof Element ? event.target : null
      // Open panels own their keys.
      if (document.querySelector('[data-slot="popover-content"], [data-note-panel][data-open="true"]') || target?.closest('input, textarea, select, [contenteditable="true"]')) return
      if (event.key === ' ' && target?.closest('a, button')) return
      if (event.key === 'ArrowRight' || event.key === 'PageDown' || (event.key === ' ' && !event.shiftKey)) turn(1)
      else if (event.key === 'ArrowLeft' || event.key === 'PageUp' || event.key === ' ') turn(-1)
      else if (event.key === 'Home') goTo(0)
      else if (event.key === 'End') goTo(bookRef.current.spreads - 1)
      else return
      event.preventDefault()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [goTo, turn])

  useEffect(() => {
    const article = hostRef.current?.closest<HTMLElement>('.note-page')
    if (!article) return
    const sheet = () => window.innerWidth - getSpine()

    // Scrolling either way lifts the page with it. The page turns once it is far enough
    // over, and the trackpad momentum that follows is ignored.
    let wheel: Turn | null = null
    let total = 0
    let idle: ReturnType<typeof setTimeout>
    const letGo = (turning: boolean) => {
      clearTimeout(idle)
      if (wheel) releaseTurn(wheel, turning)
      wheel = null
      total = 0
      lastWheelTurn = lastWheel
    }
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || (event.target instanceof Element && event.target.closest('[data-note-panel-scroll]'))) return
      event.preventDefault()
      if (document.querySelector('[data-note-panel][data-open="true"]')) return
      const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY)
      const delta = (horizontal ? event.deltaX : event.deltaY) * (event.deltaMode === 1 ? 16 : 1)
      const continuing = event.timeStamp - lastWheel < 140
      lastWheel = event.timeStamp
      if (wheel && turnRef.current !== wheel) wheel = null
      if (!wheel) {
        if (!continuing) total = 0
        const momentum = continuing && lastWheelTurn > 0 && (event.timeStamp - lastWheelTurn < 700 || Math.abs(delta) < 40)
        if (momentum && total === 0) return
        // A notched mouse wheel has nothing to follow, so one notch turns the page.
        if (!continuing && Math.abs(delta) >= 50) {
          turn(delta > 0 ? 1 : -1)
          lastWheelTurn = event.timeStamp
          return
        }
      }
      total += delta
      if (!wheel) {
        if (Math.abs(total) < 6) return
        const direction = total > 0 ? 1 : -1
        wheel = startTurn(direction, event.clientY)
        if (!wheel) {
          // The neighboring note is not ready to lift yet, so wait for a clear scroll.
          if (Math.abs(total) < (horizontal ? 80 : 30)) return
          turn(direction)
          total = 0
          lastWheelTurn = event.timeStamp
          return
        }
      }
      const { direction } = wheel
      const distance = total * direction
      const amount = Math.max(0, Math.min(1, distance / sheet()))
      moveTurn(wheel, direction > 0 ? amount : 1 - amount)
      clearTimeout(idle)
      if (amount > 0.45) letGo(true)
      else idle = setTimeout(() => letGo(distance > 30 && delta * direction > 0), 140)
    }

    let touch: { x: number; y: number; turn: Turn | null; lastX: number; lastTime: number; speed: number } | null = null
    const onTouchStart = (event: TouchEvent) => {
      if (touch?.turn) releaseTurn(touch.turn, false)
      // The note controls sit inside the pages' DOM, but touching them is not a page swipe.
      const inPages = event.target instanceof Element && !event.target.closest('[data-note-actions], .note-book-footer button')
      const point = event.touches[0]
      touch = event.touches.length === 1 && inPages && !window.getSelection()?.toString()
        ? { x: point.clientX, y: point.clientY, turn: null, lastX: point.clientX, lastTime: event.timeStamp, speed: 0 } : null
    }
    const onTouchMove = (event: TouchEvent) => {
      if (!touch) return
      const point = event.touches[0]
      const x = point.clientX - touch.x
      const y = point.clientY - touch.y
      if (!touch.turn) {
        if (window.getSelection()?.toString()) { touch = null; return }
        if (Math.abs(x) < 8 && Math.abs(y) < 8) return
        // A corner can be peeled diagonally, so only a mostly vertical drag is not a turn.
        if (Math.abs(x) < Math.abs(y) * 0.6) { touch = null; return }
        if (event.cancelable) event.preventDefault()
        touch.turn = startTurn(x < 0 ? 1 : -1, point.clientY)
        // Start from here, so the page does not jump by the distance it took to notice the swipe.
        if (touch.turn) touch.x = point.clientX
      } else {
        if (event.cancelable) event.preventDefault()
        if (turnRef.current !== touch.turn) { touch = null; return }
        // The edge of the page catches up with the finger, then stays under it.
        const { direction } = touch.turn
        const rest = direction > 0 ? window.innerWidth : window.innerWidth - 2 * sheet()
        const behind = rest - touch.x
        const moved = Math.max(0, -x * direction)
        const caught = Math.min(1, moved / Math.max(80, Math.abs(behind) * 0.6))
        const edge = moved ? point.clientX + behind * (1 - caught) ** 2 : rest
        moveTurn(touch.turn, (window.innerWidth - edge) / (2 * sheet()), point.clientY)
      }
      const elapsed = event.timeStamp - touch.lastTime
      if (elapsed > 0) touch.speed = (point.clientX - touch.lastX) / elapsed
      touch.lastX = point.clientX
      touch.lastTime = event.timeStamp
    }
    const onTouchEnd = (event: TouchEvent) => {
      const ended = touch
      touch = null
      if (!ended) return
      const x = event.changedTouches[0].clientX - ended.x
      if (ended.turn) {
        const { direction } = ended.turn
        const speed = event.timeStamp - ended.lastTime < 80 ? -ended.speed * direction : 0
        releaseTurn(ended.turn, event.type !== 'touchcancel' && (speed > 0.25 || (speed > -0.25 && -x * direction > sheet() * 0.35)))
        return
      }
      // There was nothing to lift: the neighboring note is still loading.
      if (event.type === 'touchcancel' || Math.abs(x) < 60 || Math.abs(x) < Math.abs(event.changedTouches[0].clientY - ended.y) * 1.5) return
      turn(x < 0 ? 1 : -1)
    }
    article.addEventListener('wheel', onWheel, { passive: false })
    article.addEventListener('touchstart', onTouchStart, { passive: true })
    article.addEventListener('touchmove', onTouchMove, { passive: false })
    article.addEventListener('touchend', onTouchEnd, { passive: true })
    article.addEventListener('touchcancel', onTouchEnd, { passive: true })
    return () => {
      clearTimeout(idle)
      article.removeEventListener('wheel', onWheel)
      article.removeEventListener('touchstart', onTouchStart)
      article.removeEventListener('touchmove', onTouchMove)
      article.removeEventListener('touchend', onTouchEnd)
      article.removeEventListener('touchcancel', onTouchEnd)
    }
  }, [getSpine, moveTurn, releaseTurn, startTurn, turn])

  const { first: firstPage, last: lastPage } = getSpreadPages(book, spread)
  const pageLabel = `${firstPage === lastPage ? firstPage : `${firstPage}–${lastPage}`} of ${book.pages}`

  return (
    <div ref={hostRef} className="note-book-chrome">
      {flow ? createPortal(Array.from({ length: book.spreads }, (_, index) => (
        <span key={index} aria-hidden="true" className="note-book-spread" style={{ left: index * book.step, width: book.step }} />
      )), flow) : null}
      {flow && book.step ? createPortal(Array.from({ length: book.pages }, (_, index) => (
        <PageNumber key={index} {...getPageNumber(book, index + 1)} />
      )), flow) : null}

      <div ref={curlRef} />
      {/* Scrolling and swiping open the next note; this is for keyboards and screen readers. */}
      {lastPage === book.pages && next ? (
        <div className="note-book-footer text-sm">
          <button type="button" onClick={() => turn(1)} className="sr-only bg-background text-text-strong focus-visible:not-sr-only focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-content">
            Next: {next.title}
          </button>
        </div>
      ) : null}
      <span role="status" aria-live="polite" className="sr-only">{`Page ${pageLabel}`}</span>
    </div>
  )
}

function PageNumber({ left, width, text }: ReturnType<typeof getPageNumber>) {
  return <span aria-hidden="true" className={pageNumberClass} style={{ left, width }}>{text}</span>
}
