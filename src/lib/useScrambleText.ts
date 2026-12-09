'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

const SCRAMBLE_CHARACTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!?#$%&'
const SCRAMBLE_DURATION = 600

/** Text that resolves left to right through random characters whenever it changes. */
export function useScrambleText(initial: string) {
  const [text, setText] = useState(initial)
  const textRef = useRef(initial)
  const animationFrameRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [])

  const scrambleTo = useCallback((target: string) => {
    const update = (value: string) => {
      textRef.current = value
      setText(value)
    }

    if (animationFrameRef.current !== null) {
      cancelAnimationFrame(animationFrameRef.current)
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      update(target)
      return
    }

    const source = textRef.current
    const characterCount = Math.max(source.length, target.length)
    const startedAt = performance.now()

    const scramble = (now: number) => {
      const progress = Math.min((now - startedAt) / SCRAMBLE_DURATION, 1)
      const resolvedCharacters = Math.floor(progress * characterCount)

      const nextText = Array.from({ length: characterCount }, (_, index) => {
        if (index < resolvedCharacters || progress === 1) {
          return target[index] ?? ' '
        }

        return SCRAMBLE_CHARACTERS[Math.floor(Math.random() * SCRAMBLE_CHARACTERS.length)]
      }).join('')

      update(progress === 1 ? target : nextText)

      if (progress < 1) {
        animationFrameRef.current = requestAnimationFrame(scramble)
      } else {
        animationFrameRef.current = null
      }
    }

    animationFrameRef.current = requestAnimationFrame(scramble)
  }, [])

  return [text, scrambleTo] as const
}
