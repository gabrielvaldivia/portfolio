'use client'

import type { ReactNode } from 'react'
import Link from 'next/link'
import { cn } from '@/lib/cn'
import { useVisiblePathname } from '@/lib/useVisiblePathname'

type SiteHeaderProps = {
  name?: string
  /** Shown before the name. */
  logo?: ReactNode
}

const DEFAULT_NAME = 'Gabriel Valdivia'

/** The name on its own, for pages that place it themselves. */
export function SiteHeaderFrame({ name = DEFAULT_NAME, logo, pinned = false }: SiteHeaderProps & { pinned?: boolean }) {
  return (
    <header className="site-header relative h-[94px] px-5 tablet:h-[114px] tablet:px-10">
      {/* On very wide case studies the name stays put above the fixed sidebar. */}
      <div className={`text-body text-text-strong pt-4 tablet:pt-10 ${pinned ? 'wide:fixed wide:left-10 wide:top-0 wide:z-10' : ''}`}>
        <Link
          href="/"
          className={cn(
            'inline-flex h-10 items-center duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-content',
            // Without a logo, the name is the size of the titles in Notes (.note-body-list).
            logo ? 'gap-2.5 tracking-[-0.03em] transition-opacity hover:opacity-60' : 'text-[1.125rem] tracking-[-0.01em] text-text-muted tablet:text-[1.25rem] transition-colors hover:text-text-strong focus-visible:text-text-strong',
          )}
        >
          {logo}
          {name}
        </Link>
      </div>
    </header>
  )
}

export function SiteHeaderFallback(props: SiteHeaderProps) {
  return <SiteHeaderFrame {...props} />
}

export function SiteHeader(props: SiteHeaderProps) {
  const pathname = useVisiblePathname()
  if (pathname.startsWith('/chat')) return null

  return <SiteHeaderFrame {...props} pinned={/^\/work\/[^/]+\/?$/.test(pathname)} />
}
