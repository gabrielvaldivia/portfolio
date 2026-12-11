'use client'

import { animate, useInView, useReducedMotion } from 'motion/react'
import { useEffect, useRef, type ReactNode, type RefObject } from 'react'
import { Container } from '@/components/Container'
import styles from './Wrapped.module.css'

export { styles as wrappedStyles }

/** Reveals once, when a fair share of the element is on screen. */
export function useReveal<T extends Element>(amount = 0.35): [RefObject<T | null>, boolean] {
  const ref = useRef<T>(null)
  const inView = useInView(ref, { once: true, amount })
  return [ref, inView]
}

export function Scene({
  children,
  label,
  source,
  className = '',
}: {
  children: ReactNode
  label: string
  source?: string
  className?: string
}) {
  return (
    <section aria-label={label} className={`flex min-h-[100svh] flex-col justify-center py-24 tablet:py-32 ${className}`}>
      <Container className="w-full">
        {children}
        {/* Spacing sits on a wrapper: the global unlayered `p { margin: 0 }` beats margin utilities. */}
        {source && (
          <div className="pt-14 tablet:pt-20">
            <p className="max-w-xl text-caption text-pretty text-text-muted">{source}</p>
          </div>
        )}
      </Container>
    </section>
  )
}

/** Counts up from zero once `start` turns true; renders the final value without scripts. */
export function CountUp({ value, start, className = '' }: { value: number; start: boolean; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    const node = ref.current
    if (!node) return
    if (!start || reduce) {
      node.textContent = String(value)
      return
    }
    const controls = animate(0, value, {
      duration: 1.4,
      ease: [0.2, 0.8, 0.2, 1],
      onUpdate: (latest) => {
        node.textContent = String(Math.round(latest))
      },
    })
    return () => controls.stop()
  }, [start, reduce, value])

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {value}
    </span>
  )
}

/** The giant figure that opens each scene. */
export const bigNumberClassName = 'block font-heading text-[120px] leading-[0.9] tracking-[-0.06em] tablet:text-[200px] desktop:text-[240px]'
