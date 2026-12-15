'use client'

import Link from 'next/link'
import { useVisiblePathname } from '@/lib/useVisiblePathname'

function SiteHeaderFrame({ name, pinned = false }: { name: string; pinned?: boolean }) {
  return (
    <header className="site-header relative h-[94px] px-5 tablet:h-[114px] tablet:px-10">
      {/* On very wide case studies the name stays put above the fixed sidebar. */}
      <div className={`text-body text-text-strong pt-4 tablet:pt-10 ${pinned ? 'wide:fixed wide:left-10 wide:top-0 wide:z-10' : ''}`}>
        <Link
          href="/"
          className="inline-flex h-10 items-center text-text-muted transition-colors duration-150 hover:text-text-strong focus-visible:text-text-strong focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-content"
        >
          {name}
        </Link>
      </div>
    </header>
  )
}

const DEFAULT_NAME = 'Gabriel Valdivia'

export function SiteHeaderFallback({ name = DEFAULT_NAME }: { name?: string }) {
  return <SiteHeaderFrame name={name} />
}

export function SiteHeader({ name = DEFAULT_NAME }: { name?: string }) {
  const pathname = useVisiblePathname()
  if (pathname.startsWith('/chat')) return null

  return <SiteHeaderFrame name={name} pinned={/^\/work\/[^/]+\/?$/.test(pathname)} />
}
