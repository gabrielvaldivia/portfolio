'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { StoryContext } from './storyContext'
import { slides } from './WrappedSlides'
import { cssVars } from './WrappedCharts'
import styles from './Wrapped.module.css'

const HOLD_MS = 220
/** Taps on the left part of a page go back; anywhere else goes forward. */
const BACK_ZONE = 0.3

function isControl(target: EventTarget) {
  return target instanceof Element && target.closest('a, button') !== null
}

function Chevron({ back = false }: { back?: boolean }) {
  return (
    <svg viewBox="0 0 16 16" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d={back ? 'M10 3 5 8l5 5' : 'M6 3l5 5-5 5'} />
    </svg>
  )
}

export function WrappedStory() {
  const [index, setIndex] = useState(0)
  // Bumped on every move so the page and its progress bar restart, even on the same page.
  const [visit, setVisit] = useState(0)
  const [paused, setPaused] = useState(false)
  const [held, setHeld] = useState(false)
  const [tabHidden, setTabHidden] = useState(false)
  const holdTimer = useRef<number | undefined>(undefined)
  const holding = useRef(false)
  const last = slides.length - 1
  const current = slides[index]

  const go = useCallback(
    (target: number) => {
      if (target > last) return
      setIndex(Math.max(0, target))
      setVisit((value) => value + 1)
    },
    [last],
  )

  const story = useMemo(
    () => ({
      restart: () => {
        setPaused(false)
        go(0)
      },
    }),
    [go],
  )

  // The story covers the site, so the page behind it should not scroll.
  useEffect(() => {
    const root = document.documentElement
    const previous = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = previous
    }
  }, [])

  useEffect(() => {
    const sync = () => setTabHidden(document.visibilityState === 'hidden')
    document.addEventListener('visibilitychange', sync)
    return () => document.removeEventListener('visibilitychange', sync)
  }, [])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (event.key === 'ArrowRight' || event.key === 'PageDown') {
        event.preventDefault()
        go(index + 1)
      } else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
        event.preventDefault()
        go(index - 1)
      } else if (event.key === ' ' && !isControl(event.target as EventTarget)) {
        event.preventDefault()
        setPaused((value) => !value)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, index])

  useEffect(() => () => window.clearTimeout(holdTimer.current), [])

  const endHold = () => {
    window.clearTimeout(holdTimer.current)
    if (holding.current) {
      holding.current = false
      setHeld(false)
    }
  }

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || isControl(event.target)) return
    holding.current = false
    window.clearTimeout(holdTimer.current)
    // Pressing and holding pauses, like a phone story.
    holdTimer.current = window.setTimeout(() => {
      holding.current = true
      setHeld(true)
    }, HOLD_MS)
  }

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || isControl(event.target)) return
    window.clearTimeout(holdTimer.current)
    if (holding.current) {
      endHold()
      return
    }
    const rect = event.currentTarget.getBoundingClientRect()
    go(event.clientX - rect.left < rect.width * BACK_ZONE ? index - 1 : index + 1)
  }

  const stopped = paused || held || tabHidden

  return (
    <StoryContext.Provider value={story}>
      <div className={styles.stage} role="region" aria-roledescription="story" aria-label="2026, a year in review">
        <h1 className="sr-only">2026, a year in review</h1>
        <button type="button" className={styles.sideButton} onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous page">
          <Chevron back />
        </button>

        <div
          className={styles.card}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={endHold}
          onPointerLeave={endHold}
          onContextMenu={(event) => event.preventDefault()}
        >
          {slides.map((slide, i) => (
            <section
              key={i === index ? `${slide.id}-${visit}` : slide.id}
              className={`${styles.slide} ${styles.themed} ${styles[slide.theme]} ${i === index ? styles.current : ''}`}
              aria-roledescription="page"
              aria-label={`${i + 1} of ${slides.length}: ${slide.label}`}
            >
              <div className={styles.inner}>{slide.content}</div>
            </section>
          ))}

          <div className={`${styles.chrome} ${styles.themed} ${styles[current.theme]}`}>
            <div className={styles.track} aria-hidden="true">
              {slides.map((slide, i) => (
                <span
                  key={slide.id}
                  className={`${styles.segment} ${i < index ? styles.done : ''} ${i === index ? styles.playing : ''} ${i === index && stopped ? styles.held : ''}`}
                  style={cssVars({ '--duration': `${slide.duration}ms` })}
                >
                  <span key={i === index ? visit : 'idle'} onAnimationEnd={i === index ? () => go(index + 1) : undefined} />
                </span>
              ))}
            </div>
            <div className={styles.bar}>
              <p className={`${styles.kicker} text-text-strong`}>Gabriel Valdivia · 2026</p>
              <div className={styles.controls}>
                <button type="button" className="sr-only" onClick={() => go(index - 1)}>
                  Previous page
                </button>
                <button type="button" className="sr-only" onClick={() => go(index + 1)}>
                  Next page
                </button>
                <button type="button" className={styles.control} onClick={() => setPaused((value) => !value)} aria-label={paused ? 'Play' : 'Pause'}>
                  {paused ? (
                    <svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
                      <path d="M4.5 2.8v10.4a.6.6 0 0 0 .9.5l8.2-5.2a.6.6 0 0 0 0-1L5.4 2.3a.6.6 0 0 0-.9.5Z" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
                      <rect x="3.5" y="2.5" width="3" height="11" rx="0.8" />
                      <rect x="9.5" y="2.5" width="3" height="11" rx="0.8" />
                    </svg>
                  )}
                </button>
                <Link href="/" className={styles.control} aria-label="Close and go to the homepage">
                  <svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round">
                    <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
                  </svg>
                </Link>
              </div>
            </div>
          </div>
        </div>

        <button type="button" className={styles.sideButton} onClick={() => go(index + 1)} disabled={index === last} aria-label="Next page">
          <Chevron />
        </button>
        <p className="sr-only" aria-live="polite">{`Page ${index + 1} of ${slides.length}: ${current.label}`}</p>
      </div>
    </StoryContext.Provider>
  )
}
