'use client'

import { useState, useSyncExternalStore } from 'react'
import { NotesSubscribeForm } from '@/components/NotesSubscribeForm'

const dismissalStorageKey = 'notes-detail-subscribe-dismissed-v1'

function subscribeToDismissal(onChange: () => void) {
  window.addEventListener('storage', onChange)
  return () => window.removeEventListener('storage', onChange)
}

function getDismissedSnapshot() {
  try {
    return localStorage.getItem(dismissalStorageKey) === 'true'
  } catch {
    return false
  }
}

// Wait for the browser preference so dismissed prompts never flash on reload.
const getServerDismissedSnapshot = () => true

export function NoteSubscribePrompt() {
  const dismissed = useSyncExternalStore(subscribeToDismissal, getDismissedSnapshot, getServerDismissedSnapshot)
  const [dismissedThisVisit, setDismissedThisVisit] = useState(false)

  function dismiss() {
    setDismissedThisVisit(true)
    try {
      localStorage.setItem(dismissalStorageKey, 'true')
    } catch { /* Dismissal still works for this visit when storage is unavailable. */ }
  }

  if (dismissed || dismissedThisVisit) return null

  return <NotesSubscribeForm onDismiss={dismiss} />
}
