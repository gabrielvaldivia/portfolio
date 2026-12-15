'use client'

import * as Dialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { animate, AnimatePresence, LayoutGroup, motion, motionValue, useReducedMotion, type MotionStyle } from 'motion/react'
import { useEffect, useId, useRef, useState } from 'react'
import { ContactForm, EMPTY_CONTACT_DRAFT } from '@/components/ContactForm'
import { cn } from '@/lib/cn'
import { contactMorph, isContactDocked } from '@/lib/contactMorph'
import { contactPillBottom } from '@/lib/contactPillBottom'

/**
 * The Home contact form, plus a floating Contact button that opens the same
 * form over the page. Once the form scrolls far enough into view the button
 * springs open into it, and scrolling back turns it into the button again. The
 * scroll only picks which of the two it is, so it never rests half open.
 * Without JavaScript the form is simply there.
 */
export function HomeContact({ title, email }: { title: string; email: string }) {
  const [draft, setDraft] = useState(EMPTY_CONTACT_DRAFT)
  const [open, setOpen] = useState(false)
  // As the form, the button is no longer a control.
  const [docked, setDocked] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)
  const cardContentRef = useRef<HTMLDivElement>(null)
  const pillSlotRef = useRef<HTMLDivElement>(null)
  const pillRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const layoutId = useId()
  const reduceMotion = useReducedMotion()
  const transition = { duration: reduceMotion ? 0 : 0.2, ease: 'easeOut' as const }
  const surfaceTransition = reduceMotion
    ? { duration: 0 }
    : { type: 'spring' as const, duration: 0.3, bounce: 0.18 }

  // Only the portal uses this, and it renders in the browser alone.
  const bottom = { '--note-pill-bottom': contactPillBottom(typeof navigator === 'undefined' ? '' : navigator.userAgent) } as MotionStyle

  useEffect(() => {
    const card = cardRef.current
    const content = cardContentRef.current
    if (!card || !content) return
    const progress = motionValue(0)
    let frame: number | null = null
    let isForm: boolean | null = null
    let animation: ReturnType<typeof animate> | undefined

    const draw = (slotRect: DOMRect, cardRect: DOMRect) => {
      const slot = pillSlotRef.current
      const pill = pillRef.current
      if (!slot || !pill) return
      const morph = contactMorph({
        card: cardRect,
        cardRadius: parseFloat(getComputedStyle(card).borderTopLeftRadius) || 0,
        // The slot never animates, unlike the button, which the dialog grows from.
        pill: { top: slotRect.top, bottom: slotRect.bottom, width: pill.offsetWidth },
        progress: progress.get(),
      })
      card.style.clipPath = morph.clipPath
      card.style.opacity = String(morph.cardOpacity)
      content.style.opacity = String(morph.contentOpacity)
      // The button fades itself: with any opacity on the slot around it, its blur stops seeing the page.
      slot.style.setProperty('--contact-pill-opacity', String(morph.pillOpacity))
      slot.style.visibility = morph.pillOpacity ? '' : 'hidden'
    }

    const update = () => {
      frame = null
      const slot = pillSlotRef.current
      if (!slot) return
      const slotRect = slot.getBoundingClientRect()
      const cardRect = card.getBoundingClientRect()
      // Tabbing into a field shows the form, however little of it has scrolled into view.
      const next = card.contains(document.activeElement) || isContactDocked(cardRect.top, slotRect.top, isForm === true)
      if (next !== isForm) {
        const firstRun = isForm === null
        isForm = next
        setDocked(next)
        card.style.pointerEvents = next ? '' : 'none'
        animation?.stop()
        if (firstRun || reduceMotion) progress.set(next ? 1 : 0)
        else animation = animate(progress, next ? 1 : 0, { type: 'spring', duration: 0.4, bounce: 0 })
      }
      draw(slotRect, cardRect)
    }
    const schedule = () => { frame ??= requestAnimationFrame(update) }

    update()
    const stopDrawing = progress.on('change', schedule)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    card.addEventListener('focusin', schedule)
    card.addEventListener('focusout', schedule)
    // Images and rows above the form can load in and move it without a scroll.
    const observer = new ResizeObserver(schedule)
    observer.observe(document.body)
    observer.observe(card)
    return () => {
      animation?.stop()
      stopDrawing()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      card.removeEventListener('focusin', schedule)
      card.removeEventListener('focusout', schedule)
      observer.disconnect()
      if (frame !== null) cancelAnimationFrame(frame)
      for (const element of [card, content]) element.removeAttribute('style')
    }
  }, [reduceMotion])

  return (
    <>
      <div className="flex flex-col items-center gap-10 tablet:gap-12 desktop:gap-16">
        <h2 className="max-w-4xl text-balance text-center">{title}</h2>
        <div
          ref={cardRef}
          data-contact-card
          className="w-full max-w-[720px] rounded-[20px] bg-background-alt p-6 tablet:rounded-[30px] tablet:p-8 desktop:rounded-[40px] desktop:p-10"
        >
          <div ref={cardContentRef}>
            <ContactForm email={email} draft={draft} onDraftChange={setDraft} />
          </div>
        </div>
      </div>

      <Dialog.Root open={open} onOpenChange={setOpen}>
        <LayoutGroup id={layoutId}>
          <Dialog.Portal forceMount>
            <motion.div
              ref={pillSlotRef}
              layoutRoot
              data-contact-pill
              style={bottom}
              className="pointer-events-none fixed inset-x-0 bottom-(--note-pill-bottom) z-40 flex h-12 justify-center px-5 tablet:h-14"
            >
              <Dialog.Trigger asChild>
                <motion.button
                  ref={pillRef}
                  layoutId={reduceMotion ? undefined : 'contact-surface'}
                  style={{ borderRadius: 28 }}
                  transition={surfaceTransition}
                  type="button"
                  inert={docked}
                  // Closing, this surface would fade in with its blur and show the page sharp. Only the scroll fades it.
                  className={cn(!open && 'opacity-(--contact-pill-opacity)!', 'pointer-events-auto flex h-12 cursor-pointer items-center justify-center bg-floating px-6 text-body tablet:h-14 tablet:px-8 font-medium text-text-body backdrop-blur-[40px] hover:bg-background-alt-hover hover:text-text-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-content')}
                >
                  <motion.span
                    animate={{ opacity: open ? 0 : 1 }}
                    // Closing, the label waits until the surface is nearly the button's size, or it looks stretched.
                    transition={reduceMotion ? { duration: 0 } : { duration: 0.1, delay: open ? 0 : 0.12 }}
                  >
                    Contact
                  </motion.span>
                </motion.button>
              </Dialog.Trigger>
            </motion.div>

            <AnimatePresence>
              {open && (
                <motion.div key="contact-modal" layoutRoot style={bottom} className="pointer-events-none fixed inset-0 z-70">
                  <Dialog.Overlay forceMount asChild>
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={transition}
                      className="pointer-events-auto absolute inset-0 bg-black/25"
                    />
                  </Dialog.Overlay>
                  <Dialog.Content
                    forceMount
                    asChild
                    aria-describedby={undefined}
                    onOpenAutoFocus={(event) => {
                      event.preventDefault()
                      // Keep the phone keyboard down until a field is tapped, without losing the focus trap.
                      dialogRef.current?.focus({ preventScroll: true })
                    }}
                  >
                    <motion.div
                      ref={dialogRef}
                      layoutId={reduceMotion ? undefined : 'contact-surface'}
                      style={{ borderRadius: 24 }}
                      transition={surfaceTransition}
                      // Closing clears the solid surface, so the button's blurred one is what shrinks.
                      className="pointer-events-auto absolute inset-x-5 bottom-(--note-pill-bottom) mx-auto max-h-[calc(100dvh-1.5rem-env(safe-area-inset-top)-var(--note-pill-bottom))] max-w-xl overflow-y-auto overscroll-contain bg-elevated p-6 text-text-strong outline-none transition-colors duration-100 data-[state=closed]:bg-transparent motion-reduce:transition-none tablet:p-8"
                    >
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, transition: { duration: reduceMotion ? 0 : 0.08 } }}
                        transition={transition}
                      >
                        <div className="mb-6 flex items-center justify-between gap-4">
                          <Dialog.Title className="heading-4">Contact</Dialog.Title>
                          <Dialog.Close
                            aria-label="Close contact form"
                            className="-my-2 -mr-3 flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-text-muted hover:bg-background-alt hover:text-text-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-content"
                          >
                            <X className="size-5" aria-hidden="true" />
                          </Dialog.Close>
                        </div>
                        <ContactForm email={email} draft={draft} onDraftChange={setDraft} />
                      </motion.div>
                    </motion.div>
                  </Dialog.Content>
                </motion.div>
              )}
            </AnimatePresence>
          </Dialog.Portal>
        </LayoutGroup>
      </Dialog.Root>
    </>
  )
}
