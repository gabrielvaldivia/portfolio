'use client'

import { useEffect, useSyncExternalStore } from 'react'

export type NoteMenuItem = { slug: string; title: string }

// The note page hands its list of notes to the site menu, which lives in the
// layout. Other pages never load the list.
let items: NoteMenuItem[] | null = null
const listeners = new Set<() => void>()

function setItems(next: NoteMenuItem[] | null) {
  items = next
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

export function useNoteMenuItems() {
  return useSyncExternalStore(subscribe, () => items, () => null)
}

export function NoteMenuNotes({ notes }: { notes: NoteMenuItem[] }) {
  const key = notes.map((note) => `${note.slug}\u0000${note.title}`).join('\u0001')
  useEffect(() => {
    setItems(notes)
    return () => setItems(null)
    // The list is new on every render from the server; its contents are what matter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  return null
}
