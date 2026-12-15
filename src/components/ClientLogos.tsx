'use client'

import { ChevronRight } from 'lucide-react'
import { useInView } from 'motion/react'
import Link from 'next/link'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { clientLogoAt, shuffle, type ClientLogo } from '@/lib/clientLogos'
import { cn } from '@/lib/cn'

const PLACES = 3
const PHONE_PLACES = 4
/** Three in a row, or two by two on phones. */
const PLACE_CLASSES = [
  'col-start-1 row-start-1',
  'col-start-2 row-start-1',
  'col-start-1 row-start-2 tablet:col-start-3 tablet:row-start-1',
  'col-start-2 row-start-2',
]
const STEP_MS = 4000
const FADE_MS = 400
/** Each place changes a little after the one before it. */
const STAGGER_MS = 100

const subscribeToNothing = () => () => {}

const phoneQuery = '(max-width: 809px)'
const isPhone = () => window.matchMedia(phoneQuery).matches
const subscribeToPhone = (onChange: () => void) => {
  const query = window.matchMedia(phoneQuery)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

/**
 * Client logos on gray cards, in a new order on every load. Every place holds a
 * card, then lifts it out before its next one rises in, and no logo returns until
 * all the others have been shown. The rest stay in the page for screen readers, and
 * nothing moves while the cards are out of view.
 */
export function ClientLogos({ clients, className }: { clients: ClientLogo[]; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref)
  const [step, setStep] = useState(0)
  // The server can't pick the order, or the browser would disagree with it, so it changes once hydrated.
  const [shuffled] = useState(() => shuffle(clients))
  const hydrated = useSyncExternalStore(subscribeToNothing, () => true, () => false)
  // The fourth place joins on phones once hydrated, in space the grid already has.
  const places = useSyncExternalStore(subscribeToPhone, isPhone, () => false) ? PHONE_PLACES : PLACES

  useEffect(() => {
    if (!inView || clients.length <= places) return
    const timer = setInterval(() => setStep((current) => current + 1), STEP_MS)
    return () => clearInterval(timer)
  }, [inView, clients.length, places])

  if (!clients.length) return null

  return (
    <div ref={ref} className={className}>
      <h3 className="heading-4 text-body text-text-muted">
        <Link
          href="/clients"
          className="inline-flex items-center gap-1 transition-opacity hover:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-content"
        >
          Clients
          <ChevronRight aria-hidden="true" strokeWidth={1.5} className="size-4 shrink-0 tablet:size-5" />
        </Link>
      </h3>
      <div className="mt-6 grid grid-cols-2 gap-3 tablet:grid-cols-3 tablet:gap-4">
        {(hydrated ? shuffled : clients).map((client, index) => {
          const { place, state } = clientLogoAt(index, { step, places, total: clients.length })
          return (
            <div
              key={client.id}
              style={state === 'waiting' ? undefined : {
                transitionDuration: `${FADE_MS}ms`,
                transitionDelay: `${place * STAGGER_MS + (state === 'shown' ? FADE_MS : 0)}ms`,
              }}
              className={cn(
                'flex aspect-video min-w-0 items-center justify-center rounded-xl bg-background-alt ease-in-out motion-reduce:translate-none tablet:rounded-2xl dark:bg-content/6',
                PLACE_CLASSES[place],
                state !== 'waiting' && 'transition-[opacity,translate]',
                state === 'shown' ? 'opacity-100' : 'opacity-0',
                state === 'leaving' && '-translate-y-2.5',
                state === 'waiting' && 'translate-y-2.5',
              )}
            >
              {/* The logos are black SVGs. Their width has to win over the img rule in globals.css. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={client.url}
                alt={client.name}
                fetchPriority="low"
                decoding="async"
                draggable={false}
                className="dark-invert h-auto max-h-5 w-auto max-w-3/5! tablet:max-h-6 desktop:max-h-8 dark:opacity-60"
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}
