'use client'

import { useId } from 'react'
import { BookOpen, ScrollText } from 'lucide-react'
import { updateNoteReader, useNoteReader } from '@/components/useNoteReader'
import { defaultNoteReader, noteSizeRange, type NoteFont } from '@/lib/noteReader'
import { noteReaderFontVariables } from '@/lib/noteReaderFonts'
import { cn } from '@/lib/cn'

const fonts: { value: NoteFont; label: string; family: string }[] = [
  { value: 'sans', label: 'Sans', family: 'var(--font-inter), sans-serif' },
  { value: 'serif', label: 'Serif', family: 'var(--font-note-serif), serif' },
  { value: 'mono', label: 'Mono', family: 'var(--font-note-mono), monospace' },
  { value: 'typewriter', label: 'Type', family: 'var(--font-note-typewriter), monospace' },
]
const layouts = [
  { value: 'scroll', label: 'Scroll', Icon: ScrollText },
  { value: 'book', label: 'Book', Icon: BookOpen },
] as const

const optionClass = 'relative flex cursor-pointer items-center justify-center rounded-xl border border-border text-text-body hover:text-text-strong has-checked:border-content has-checked:text-text-strong has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-content'

export function NoteReaderReset() {
  const { font, size, layout } = useNoteReader()
  if (font === defaultNoteReader.font && (layout === 'book' || size === defaultNoteReader.size)) return null
  return (
    <button type="button" onClick={() => updateNoteReader({ font: defaultNoteReader.font, ...(layout === 'scroll' && { size: defaultNoteReader.size }) })}
      className="min-h-11 rounded-lg px-2 text-sm text-text-muted hover:text-text-strong focus-visible:outline-2 focus-visible:outline-content">
      Reset
    </button>
  )
}

export function NoteReaderControls() {
  const id = useId()
  const { font, size, layout } = useNoteReader()
  return (
    <div className={cn(noteReaderFontVariables, 'px-4 pt-1 pb-4')}>
      <fieldset>
        <legend className="sr-only">Layout</legend>
        <div className="grid grid-cols-2 gap-2">
          {layouts.map(({ value, label, Icon }) => (
            <label key={value} className={cn(optionClass, 'h-11 gap-2 text-sm')}>
              <input type="radio" name={`${id}-layout`} value={value} checked={layout === value}
                onChange={() => updateNoteReader({ layout: value })} className="sr-only" />
              <Icon className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="mt-5">
        <legend className="sr-only">Font</legend>
        <div className="grid grid-cols-4 gap-2">
          {fonts.map(({ value, label, family }) => (
            <label key={value} className={cn(optionClass, 'h-[72px] flex-col gap-1')}>
              <input type="radio" name={`${id}-font`} value={value} checked={font === value}
                onChange={() => updateNoteReader({ font: value })} className="sr-only" />
              <span aria-hidden="true" className="text-2xl leading-none" style={{ fontFamily: family }}>Aa</span>
              <span className="text-xs leading-none">{label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {/* Book pages size their text from the window, so the panel closes up over the slider. */}
      <div className="note-size-row" data-open={layout !== 'book'} aria-hidden={layout === 'book'} inert={layout === 'book'}>
        <div className="min-h-0 overflow-hidden">
          <div className="flex items-center gap-3 pt-5">
            <span aria-hidden="true" className="text-sm leading-none">A</span>
            <input type="range" className="note-size-slider" aria-label="Text size" aria-valuetext={`${size}%`}
              min={noteSizeRange.min} max={noteSizeRange.max} step={noteSizeRange.step} value={size}
              style={{ '--note-size-progress': `${(size - noteSizeRange.min) / (noteSizeRange.max - noteSizeRange.min) * 100}%` } as React.CSSProperties}
              onChange={(event) => updateNoteReader({ size: Number(event.target.value) })} />
            <span aria-hidden="true" className="text-2xl leading-none">A</span>
          </div>
        </div>
      </div>
    </div>
  )
}
