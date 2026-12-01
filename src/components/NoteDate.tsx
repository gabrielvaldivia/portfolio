'use client'

import { useState } from 'react'

const relativeFormatter = new Intl.RelativeTimeFormat('en-US', { numeric: 'always' })
const minute = 60_000
const day = 24 * 60 * minute
const relativeUnits = [
  ['year', 365 * day],
  ['month', 30 * day],
  ['week', 7 * day],
  ['day', day],
  ['hour', 60 * minute],
  ['minute', minute],
] as const

function formatRelativeDate(dateTime: string) {
  const difference = new Date(dateTime).getTime() - Date.now()
  for (const [unit, duration] of relativeUnits) {
    if (Math.abs(difference) >= duration) {
      return relativeFormatter.format(Math.trunc(difference / duration), unit)
    }
  }
  return 'just now'
}

export function NoteDate({ dateTime, label }: { dateTime: string; label: string }) {
  const [relativeDate, setRelativeDate] = useState<string | null>(null)
  const action = relativeDate ? 'Show absolute date' : 'Show relative date'

  return (
    <button
      type="button"
      onClick={() => setRelativeDate(relativeDate ? null : formatRelativeDate(dateTime))}
      title={action}
      aria-label={`${relativeDate || label}. ${action}`}
      className="cursor-pointer rounded-sm tabular-nums underline-offset-4 hover:text-text-strong hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-content"
    >
      <time dateTime={dateTime}>{relativeDate || label}</time>
    </button>
  )
}
