'use client'

import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { findPreviousPage, type TabHistory } from '@/lib/previousPage'
import { useVisiblePathname } from '@/lib/useVisiblePathname'

/**
 * Closes a project or Activity on valdivia.works, going back to the page it was
 * opened from, where that was scrolled to, or Home if the visit started here. It is
 * always rendered and globals.css shows it on pages marked data-project-page or
 * data-closable-page, because the cached layout doesn't know which page it is on.
 */
export function PageClose() {
  const pathname = useVisiblePathname()
  const router = useRouter()
  const current = useRef(pathname)
  const arrivedFromPage = useRef(false)

  useEffect(() => {
    if (current.current === pathname) return
    current.current = pathname
    arrivedFromPage.current = true
  }, [pathname])

  const goBack = (event: { preventDefault: () => void }) => {
    const history = (window as Window & { navigation?: TabHistory }).navigation
    if (history?.currentEntry) {
      const previous = findPreviousPage(history.entries(), history.currentEntry.index)
      if (!previous) return
      event.preventDefault()
      // Rejects when another navigation takes over, which is fine.
      const { committed, finished } = history.traverseTo(previous.key)
      committed?.catch(() => {})
      finished?.catch(() => {})
      return
    }
    // Older browsers can't say what came before, only that something did.
    if (!arrivedFromPage.current) return
    event.preventDefault()
    router.back()
  }

  return (
    <div className="site-nav page-close fixed top-0 right-0 z-50 px-5 pt-4 tablet:px-10 tablet:pt-10">
      <Link
        href="/"
        aria-label="Close page"
        onNavigate={goBack}
        className="flex size-10 items-center justify-center rounded-full bg-neutral-300/45 text-text-strong backdrop-blur-[40px] transition-colors duration-150 hover:bg-neutral-300/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-content dark:bg-neutral-700/45 dark:hover:bg-neutral-700/60"
      >
        <X aria-hidden="true" strokeWidth={1.5} absoluteStrokeWidth className="size-5" />
      </Link>
    </div>
  )
}
