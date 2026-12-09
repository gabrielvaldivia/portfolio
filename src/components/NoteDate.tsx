'use client'

import { useState } from 'react'
import { useScrambleText } from '@/lib/useScrambleText'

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
  const [displayedDate, scrambleDateTo] = useScrambleText(label)
  const action = relativeDate ? 'Show absolute date' : 'Show relative date'

  const handleClick = () => {
    const next = relativeDate ? null : formatRelativeDate(dateTime)
    setRelativeDate(next)
    scrambleDateTo(next || label)
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={`${relativeDate || label}. ${action}`}
      className="cursor-pointer rounded-sm tabular-nums focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-content"
    >
      <time dateTime={dateTime} className="whitespace-pre">{displayedDate}</time>
    </button>
  )
}
