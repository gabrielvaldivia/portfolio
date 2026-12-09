'use client'

import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react'
import { Heart } from 'lucide-react'
import { cn } from '@/lib/cn'

type ModuleLikeButtonProps = {
  targetId: string
  initialCount?: number
  noun?: string
  tabIndex?: number
  variant?: 'default' | 'pill'
  eager?: boolean
  countReveal?: boolean
  onLoadSettled?: () => void
}

export function ModuleLikeButtonShell({
  initialCount = 0,
  noun = 'module',
  tabIndex,
  variant = 'default',
}: {
  initialCount?: number
  noun?: string
  tabIndex?: number
  variant?: 'default' | 'pill'
}) {
  return (
    <div className="relative pointer-events-auto">
      <button
        type="button"
        tabIndex={tabIndex}
        disabled
        aria-label={`Like this ${noun}. ${initialCount} total likes.`}
        className={cn(
          'touch-manipulation select-none items-center gap-1.5 rounded-full font-medium transition-colors duration-150',
          variant === 'pill'
            ? 'inline-grid h-11 min-w-11 grid-cols-[18px_minmax(1ch,auto)] justify-center px-3 text-sm text-text-body hover:bg-background-alt hover:text-text-strong'
            : 'inline-flex h-8 bg-black/20 hover:bg-black/30 backdrop-blur-md px-2.5 text-caption text-text-on-media-strong',
          'disabled:cursor-default',
          variant !== 'pill' && 'disabled:opacity-70',
        )}
      >
        <span className={cn('relative inline-flex size-[18px] items-center justify-center overflow-visible', variant === 'pill' && 'col-start-1 row-start-1', variant === 'pill' && initialCount === 0 && 'col-span-2 justify-self-center')}>
          <Heart size={17} strokeWidth={1.5} absoluteStrokeWidth aria-hidden="true" />
        </span>
        <span aria-hidden="true" className={cn('relative h-[1em] min-w-[1ch] items-center overflow-hidden tabular-nums leading-none', initialCount === 0 && variant !== 'pill' ? 'hidden' : 'inline-flex', variant === 'pill' && 'col-start-2 row-start-1 font-mono text-text-muted', initialCount === 0 && variant === 'pill' && 'invisible')}>
          <span className="inline-block">{variant === 'pill' ? initialCount.toLocaleString('en-US', { notation: 'compact' }) : initialCount}</span>
        </span>
      </button>
    </div>
  )
}

export function LazyModuleLikeButton(props: ModuleLikeButtonProps) {
  const [LoadedButton, setLoadedButton] = useState<ComponentType<ModuleLikeButtonProps> | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const loadingRef = useRef(false)
  const mountedRef = useRef(true)

  const loadButton = useCallback(() => {
    if (LoadedButton || loadingRef.current) return
    loadingRef.current = true

    void import('./ModuleLikeButton')
      .then((mod) => {
        if (mountedRef.current) setLoadedButton(() => mod.ModuleLikeButton)
      })
      .catch(() => {
        loadingRef.current = false
        if (mountedRef.current) props.onLoadSettled?.()
      })
  }, [LoadedButton, props.onLoadSettled])

  useEffect(() => {
    mountedRef.current = true
    const root = rootRef.current

    if (props.eager || !root || typeof IntersectionObserver === 'undefined') {
      loadButton()
      return () => {
        mountedRef.current = false
      }
    }

    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return
      observer.disconnect()
      loadButton()
    }, {
      rootMargin: '1000px 0px',
    })
    observer.observe(root)

    return () => {
      mountedRef.current = false
      observer.disconnect()
    }
  }, [loadButton, props.eager])

  return (
    <div
      ref={rootRef}
      onFocusCapture={loadButton}
      onPointerEnter={loadButton}
      onPointerDownCapture={loadButton}
    >
      {LoadedButton
        ? <LoadedButton {...props} />
        : (
          <ModuleLikeButtonShell
            initialCount={props.initialCount}
            noun={props.noun}
            tabIndex={props.tabIndex}
            variant={props.variant}
          />
        )}
    </div>
  )
}
