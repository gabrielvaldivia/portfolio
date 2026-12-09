'use client'

import { useSyncExternalStore } from 'react'
import { applyNoteReader, defaultNoteReader, noteReaderStorageKey, parseNoteReader, type NoteReaderSettings } from '@/lib/noteReader'
import { firstTextIn } from '@/lib/noteReaderPosition'

const listeners = new Set<() => void>()
let settings: NoteReaderSettings | undefined

function getSettings() {
  if (!settings) {
    try { settings = parseNoteReader(localStorage.getItem(noteReaderStorageKey)) }
    catch { settings = defaultNoteReader }
  }
  return settings
}

function commit(next: NoteReaderSettings) {
  settings = next
  applyNoteReader(document.documentElement, next)
  listeners.forEach((listener) => listener())
}


function onStorage(event: StorageEvent) {
  if (event.key === noteReaderStorageKey || event.key === null) commit(parseNoteReader(event.newValue))
}

function subscribe(listener: () => void) {
  if (!listeners.size) window.addEventListener('storage', onStorage)
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
    if (!listeners.size) window.removeEventListener('storage', onStorage)
  }
}

export function useNoteReader() {
  return useSyncExternalStore(subscribe, getSettings, () => defaultNoteReader)
}

/**
 * Where book mode opens: a passage carried over from scrolling, a chapter's last page, or its second
 * spread when its opening page was already read beside the end of the note before it.
 */
export type BookEntry = { slug: string; at: Range | 'start' | 'second' | 'end' }
let bookEntry: BookEntry | null = null
export const getBookEntry = (slug: string) => bookEntry?.slug === slug ? bookEntry.at : 'start'
export const setBookEntry = (entry: BookEntry) => { bookEntry = entry }
/** Used once, so coming back to a note later opens it at the start. */
export const clearBookEntry = (slug: string) => { if (bookEntry?.slug === slug) bookEntry = null }

const readingLine = 120
/** The exact word last brought to the reading line. Its line can begin with words from the page before. */
let scrollPlace: { range: Range; y: number } | null = null

export function updateNoteReader(change: Partial<NoteReaderSettings>) {
  const previous = getSettings()
  const next = { ...previous, ...change }
  const article = document.querySelector<HTMLElement>('.note-page[data-note-slug]')
  const body = article?.querySelector('.rich-text')
  let place: Range | null = null
  let top = readingLine
  if (article && body) {
    if (previous.layout === 'book') {
      const scroller = article.querySelector('.note-book-scroller')!
      // The opening pages lead back to the title.
      if (scroller.scrollLeft > 1) place = firstTextIn(body, scroller.getBoundingClientRect())
    } else if (body.getBoundingClientRect().top < readingLine) {
      const settled = scrollPlace && body.contains(scrollPlace.range.startContainer) && Math.abs(window.scrollY - scrollPlace.y) < 16
      place = settled ? scrollPlace!.range : firstTextIn(body, { left: 0, right: window.innerWidth, top: readingLine, bottom: window.innerHeight })
      if (place) top = place.getBoundingClientRect().top
    }
    if (next.layout === 'book' && previous.layout !== 'book') {
      setBookEntry({ slug: article.dataset.noteSlug!, at: place || 'start' })
    }
  }

  commit(next)
  try { localStorage.setItem(noteReaderStorageKey, JSON.stringify(next)) } catch { /* Still works for this visit. */ }

  // Book mode repositions itself after measuring its pages.
  if (next.layout === 'scroll' && (place || previous.layout === 'book')) {
    window.scrollTo({
      top: place ? window.scrollY + place.getBoundingClientRect().top - top : 0,
      behavior: 'instant',
    })
    scrollPlace = place && { range: place, y: window.scrollY }
  }
}
