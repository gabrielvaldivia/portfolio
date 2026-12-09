'use client'

import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/cn'

type NotePanelProps = {
  open: boolean
  title: string
  label: string
  headerAction?: ReactNode
  className?: string
  /** Where the keyboard goes after closing: the button that opened the panel, or the note. */
  returnFocus: RefObject<string>
  onClose: () => void
  children: ReactNode
}

/**
 * The note controls' own surface. It is always laid out at full size and clipped to the pill,
 * so the pill itself grows into the panel, like the site menu.
 */
export function NotePanel({ open, title, label, headerAction, className, returnFocus, onClose, children }: NotePanelProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  // Until it first opens, the surface matches the buttons at once as their counts load.
  const [animated, setAnimated] = useState(false)
  if (open && !animated) setAnimated(true)

  useEffect(() => {
    const panel = panelRef.current
    if (!open || !panel) return
    // Open neutrally, rather than drawing a focus ring around the first control.
    panel.focus({ preventScroll: true })
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    // The backdrop handles the page. This covers what sits above it, such as the site menu.
    const onOutside = (event: Event) => {
      if (event.target instanceof Element && !event.target.closest('[data-note-actions]')) onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onOutside)
    document.addEventListener('focusin', onOutside)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onOutside)
      document.removeEventListener('focusin', onOutside)
      const focused = document.activeElement
      if (focused && focused !== document.body && !panel.contains(focused)) return
      document.querySelector<HTMLElement>(returnFocus.current)?.focus({ preventScroll: true })
    }
  }, [open, onClose, returnFocus])

  return (
    <div ref={panelRef} data-note-panel data-open={open} data-animated={animated} role="dialog" aria-label={label} tabIndex={-1}
      aria-hidden={!open} inert={!open}
      className={cn('flex flex-col bg-floating text-sm text-text-strong outline-none backdrop-blur-[40px]', className)}>
      <div className={cn('flex min-h-0 flex-1 flex-col transition-opacity duration-200 motion-reduce:duration-0', open ? 'opacity-100 delay-75' : 'opacity-0')}>
        <div className="flex min-h-[60px] shrink-0 items-center gap-1 py-2 pr-2 pl-4">
          <p className="flex-1 text-base font-semibold">{title}</p>
          {headerAction}
          <button type="button" aria-label={`Close ${label.toLowerCase()}`} onClick={onClose}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-text-muted hover:text-text-strong focus-visible:outline-2 focus-visible:outline-content">
            <X className="size-5" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
        <div data-note-panel-scroll className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
      </div>
    </div>
  )
}
