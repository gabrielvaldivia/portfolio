'use client'

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { ChevronLeft } from 'lucide-react'
import Link from 'next/link'
import { useVisiblePathname } from '@/lib/useVisiblePathname'
import { useNoteMenuItems } from '@/components/NoteMenuNotes'
import { useNoteReader } from '@/components/useNoteReader'
import { cn } from '@/lib/cn'
import { orderPersonalNavigationItems, orderStudioNavigationItems } from '@/lib/siteNavigation'
import type { SiteKey } from '@/lib/sites'

type NavMenuPage = {
  label: string
  url: string
}

const fallbackPages: NavMenuPage[] = [
  { label: 'Home', url: '/' },
  { label: 'Work', url: '/work' },
  { label: 'Notes', url: '/notes' },
  { label: 'Photos', url: '/photos' },
  { label: 'People', url: '/people' },
]

const expandedDesktopPagePool = [
  { label: 'Home', url: '/' },
  { label: 'Work', url: '/work' },
  { label: 'Notes', url: '/notes' },
] as const

const studioExpandedDesktopPagePool = [
  { label: 'Home', url: '/' },
  { label: 'About', url: '/about' },
  { label: 'Work', url: '/work' },
  { label: 'Clients', url: '/clients' },
] as const

const expandedDesktopCollapseOffsets = [196, 124, 60] as const

const desktopNavCollapseThreshold = 64
const desktopNavExpandThreshold = 16
const closedMenuSurface = 'bg-neutral-300/45 peer-hover:bg-neutral-300/60 dark:bg-neutral-700/45 dark:peer-hover:bg-neutral-700/60'
const openMenuSurface = 'bg-floating'
// The panel is always rendered at full size; clip-path shrinks it to the
// 40px circle the toggle sits on, so the button itself grows into the menu.
const closedMenuClip = 'inset(0 0 calc(100% - 40px) calc(100% - 40px) round 20px)'
const openMenuClip = 'inset(0 0 0 0 round 20px)'

const subscribeToHydration = () => () => {}
const getHydratedSnapshot = () => true
const getServerHydratedSnapshot = () => false

function isNavPageActive(pathname: string, url: string) {
  return pathname === url
    || (url !== '/' && pathname.startsWith(`${url}/`))
}

export function NavMenu({ pages, site = 'personal' }: { pages?: NavMenuPage[]; site?: SiteKey }) {
  const [open, setOpen] = useState(false)
  const [expandedNavHidden, setExpandedNavHidden] = useState(false)
  const pathname = useVisiblePathname()
  const hydrated = useSyncExternalStore(subscribeToHydration, getHydratedSnapshot, getServerHydratedSnapshot)
  // A cached shared layout can be prerendered under a different route. Keep
  // shortcut text identical in server HTML and the first hydration render,
  // then use the actual browser route without rebuilding the whole page.
  const shortcutPathname = hydrated ? pathname : '/'
  const isChat = pathname.startsWith('/chat')
  const navPages = site === 'studio'
    ? orderStudioNavigationItems(pages || [])
    : orderPersonalNavigationItems(pages?.length ? pages : fallbackPages)
  const desktopPagePool = site === 'studio' ? studioExpandedDesktopPagePool : expandedDesktopPagePool
  const currentShortcutUrl = shortcutPathname === '/'
    ? '/'
    : desktopPagePool.find((page) => isNavPageActive(shortcutPathname, page.url))?.url
  const desktopPages = desktopPagePool
    .filter((page) => page.url !== currentShortcutUrl)
    .slice(0, 3)
    // Offsets count from the menu button, so a shorter row takes the last ones.
    .map((page, index, shown) => ({
      ...page,
      collapseOffset: expandedDesktopCollapseOffsets[index + expandedDesktopCollapseOffsets.length - shown.length],
    }))
  const readingBook = useNoteReader().layout === 'book' && /^\/notes\/[^/]+\/?$/.test(pathname)
  const expandedControlsHidden = expandedNavHidden || readingBook || open
  const collapsedMenuButtonVisible = expandedControlsHidden

  const handleMenuNavigate = (event: { preventDefault: () => void }, url: string) => {
    if (url !== '/' || pathname !== '/') return

    event.preventDefault()
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }

  useEffect(() => {
    let animationFrame: number | null = null

    const updateExpandedNav = () => {
      animationFrame = null
      const latest = window.scrollY
      setExpandedNavHidden((currentlyHidden) => (
        currentlyHidden
          ? latest > desktopNavExpandThreshold
          : latest >= desktopNavCollapseThreshold
      ))
    }

    const handleScroll = () => {
      if (animationFrame === null) {
        animationFrame = requestAnimationFrame(updateExpandedNav)
      }
    }

    updateExpandedNav()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', handleScroll)
      if (animationFrame !== null) cancelAnimationFrame(animationFrame)
    }
  }, [])

  return (
    <>
      {/* Desktop — top right */}
      <nav
        className={cn('fixed top-0 right-0 z-50 hidden tablet:block p-10', !isChat && 'site-nav')}
        style={isChat ? { transform: 'translateY(var(--chat-viewport-top, 0px))' } : undefined}
      >
        <div className={cn('relative flex items-center justify-end', isChat && 'chat-nav-content')}>
          <div
            aria-hidden={expandedControlsHidden}
            inert={expandedControlsHidden ? true : undefined}
            className={cn(
              'site-nav-links absolute right-16 top-0 flex h-10 items-center gap-6 whitespace-nowrap',
              expandedControlsHidden && 'pointer-events-none',
            )}
          >
            {desktopPages.map((page) => (
              <div
                key={page.collapseOffset}
                style={{
                  opacity: expandedControlsHidden ? 0 : 1,
                  transform: expandedControlsHidden
                    ? `translateX(${page.collapseOffset}px) scale(0.82)`
                    : 'translateX(0) scale(1)',
                }}
                className="origin-right transition-[opacity,transform] duration-200 ease-out motion-reduce:duration-0"
              >
                <Link
                  href={page.url}
                  prefetch
                  aria-current={isNavPageActive(pathname, page.url) ? 'page' : undefined}
                  className="rounded-sm text-body text-text-muted transition-colors duration-150 hover:text-text-strong focus-visible:text-text-strong focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-content"
                >
                  {page.label}
                </Link>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={false}
            aria-hidden={expandedControlsHidden}
            tabIndex={expandedControlsHidden ? -1 : 0}
            style={{
              opacity: expandedControlsHidden ? 0 : 1,
              transform: `scale(${expandedControlsHidden ? 0.82 : 1})`,
            }}
            className={cn(
              'site-nav-links group absolute right-0 top-0 flex h-10 origin-right items-center rounded-sm text-body text-text-strong transition-[opacity,transform] duration-200 ease-out motion-reduce:duration-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-content',
              expandedControlsHidden && 'pointer-events-none',
            )}
          >
            <span className="text-text-muted transition-colors duration-150 group-hover:text-text-strong group-focus-visible:text-text-strong">
              More
            </span>
          </button>

          <MorphMenu
            open={open}
            setOpen={setOpen}
            pages={navPages}
            pathname={pathname}
            onNavigate={handleMenuNavigate}
            visible={collapsedMenuButtonVisible}
          />
        </div>
      </nav>

      {/* Mobile — top right */}
      <nav
        className="mobile-site-nav fixed top-0 right-0 z-[61] tablet:hidden p-4"
        style={isChat ? { transform: 'translateY(var(--chat-viewport-top, 0px))' } : undefined}
      >
        <div className={cn('relative', isChat && 'chat-nav-content')}>
          <MorphMenu
            open={open}
            setOpen={setOpen}
            pages={navPages}
            pathname={pathname}
            onNavigate={handleMenuNavigate}
          />
        </div>
      </nav>

      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setOpen(false)}
        />
      )}
    </>
  )
}

const MAX_MENU_NOTES = 9

function MorphMenu({
  open,
  setOpen,
  pages,
  pathname,
  onNavigate,
  visible = true,
}: {
  open: boolean
  setOpen: (open: boolean) => void
  pages: NavMenuPage[]
  pathname: string
  onNavigate: (event: { preventDefault: () => void }, url: string) => void
  visible?: boolean
}) {
  // On a note, the menu opens on the list of notes; back shows the site's pages,
  // which slide in from the left one after another
  const notes = useNoteMenuItems()
  const onNote = Boolean(notes?.length) && /^\/notes\/[^/]+\/?$/.test(pathname)
  const [view, setView] = useState<'notes' | 'pages'>('pages')
  const [cascaded, setCascaded] = useState(false)
  const [size, setSize] = useState<{ width: number; height: number } | null>(null)
  const pagesRef = useRef<HTMLDivElement>(null)
  const notesRef = useRef<HTMLDivElement>(null)
  const notesListRef = useRef<HTMLDivElement>(null)
  // The nine newest notes, keeping the one being read in the list if it's older
  const activeNoteIndex = notes?.findIndex((note) => pathname === `/notes/${note.slug}`) ?? -1
  const menuNotes = !notes
    ? []
    : activeNoteIndex >= MAX_MENU_NOTES
      ? [...notes.slice(0, MAX_MENU_NOTES - 1), notes[activeNoteIndex]]
      : notes.slice(0, MAX_MENU_NOTES)

  // Closed, the menu goes back to where it opens: at once if it hasn't been
  // open, otherwise once it has finished closing
  const wasOpen = useRef(false)
  useEffect(() => {
    if (open) { wasOpen.current = true; return }
    const reset = () => { setView(onNote ? 'notes' : 'pages'); setCascaded(false) }
    if (!wasOpen.current) return reset()
    const id = window.setTimeout(() => { wasOpen.current = false; reset() }, 300)
    return () => window.clearTimeout(id)
  }, [open, onNote])

  useLayoutEffect(() => {
    const el = view === 'notes' && onNote ? notesRef.current : pagesRef.current
    if (!el) return
    const measure = () => setSize((current) => (
      current?.width === el.offsetWidth && current.height === el.offsetHeight ? current : { width: el.offsetWidth, height: el.offsetHeight }
    ))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [view, onNote, notes])

  // Opening on a long list, the current note is in view
  useEffect(() => {
    if (!open || view !== 'notes') return
    const list = notesListRef.current
    const active = list?.querySelector<HTMLElement>('[data-active]')
    if (list && active) list.scrollTop = active.offsetTop - list.clientHeight / 2 + active.offsetHeight / 2
  }, [open, view])

  return (
    <div
      aria-hidden={!visible}
      style={{
        opacity: visible ? 1 : 0,
        transform: `scale(${visible ? 1 : 0.82})`,
      }}
      className={cn(
        'relative size-10 origin-top-right transition-[opacity,transform] duration-200 ease-out motion-reduce:duration-0',
        !visible && 'pointer-events-none',
      )}
    >
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={open}
        tabIndex={visible ? 0 : -1}
        className={cn(
          'site-menu-toggle group peer absolute right-0 top-0 z-10 flex size-10 cursor-pointer items-center justify-center rounded-full transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-content',
          'text-text-strong',
        )}
      >
                <div
          className={cn(
            'w-4 h-3 relative flex flex-col justify-center items-center transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:duration-0',
            // Open: nudge the X so its top and right insets match and it centers on
            // the first item's lowercase letters. Fade the whole icon (not each line) so the crossing
            // stays even, landing on the same tone as deselected items (40%).
            open && '-translate-x-[4.5px] translate-y-[4.75px] opacity-40 group-hover:opacity-100 group-focus-visible:opacity-100',
          )}
        >
          <span
            className={`block h-[1.5px] w-4 bg-current transition-all duration-300 ease-out absolute ${
              open ? 'rotate-45 top-[5px]' : 'top-[2px]'
            }`}
          />
          <span
            className={`block h-[1.5px] bg-current transition-all duration-300 ease-out absolute ${
              open ? 'w-4 -rotate-45 top-[5px]' : 'w-2.5 top-[9px]'
            }`}
          />
        </div>
      </button>

      <div
        aria-hidden={!open}
        inert={open ? undefined : true}
        style={{ clipPath: open ? openMenuClip : closedMenuClip }}
        className={cn(
          'absolute right-0 top-0 rounded-[20px] backdrop-blur-[40px] transition-[clip-path,background-color] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:duration-0',
          open ? openMenuSurface : closedMenuSurface,
        )}
      >
        {/* Both views stay mounted; the panel eases between their sizes */}
        <div
          className="relative overflow-hidden transition-[width,height] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:duration-0"
          style={size ? { width: size.width, height: size.height } : undefined}
        >
          <div
            ref={pagesRef}
            aria-hidden={view !== 'pages'}
            inert={view === 'pages' ? undefined : true}
            className={cn('flex min-w-[200px] flex-col pt-[4px] pb-2 pl-4 pr-12', (size || view !== 'pages') && 'absolute top-0 left-0')}
          >
            {pages.map((page, index) => {
              const isActive = isNavPageActive(pathname, page.url)
              const shown = open && view === 'pages'
              return (
                <Link
                  key={page.url}
                  href={page.url}
                  prefetch={true}
                  tabIndex={shown ? undefined : -1}
                  onClick={() => setOpen(false)}
                  onNavigate={(event) => onNavigate(event, page.url)}
                  aria-current={isActive ? 'page' : undefined}
                  // Back from the notes: the pages arrive from the left, one after another
                  style={{ transitionDelay: shown ? `${cascaded ? 60 + index * 40 : 75}ms` : '0ms' }}
                  className={cn(
                    'flex items-center gap-2 whitespace-nowrap py-1.5 text-body transition-[color,opacity,translate] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:translate-x-0 motion-reduce:duration-0',
                    shown ? 'translate-x-0 opacity-100' : 'opacity-0',
                    !shown && view !== 'pages' && '-translate-x-3',
                    isActive ? 'text-text-strong' : 'text-text-subtle hover:text-text-strong',
                  )}
                >
                  <span className={`w-2 h-2 rounded-full shrink-0 ${isActive ? 'bg-current' : 'bg-transparent'}`} />
                  {page.label}
                </Link>
              )
            })}
          </div>

          {notes && (
            <div
              ref={notesRef}
              aria-hidden={view !== 'notes'}
              inert={view === 'notes' ? undefined : true}
              className="absolute top-0 left-0 flex w-[min(288px,calc(100vw-32px))] flex-col pb-2"
            >
              {/* The title starts where the note titles do, level with the chevron */}
              <div className="relative flex h-10 items-center pl-9">
                <button
                  type="button"
                  onClick={() => {
                    setCascaded(true)
                    setView('pages')
                    // The back button goes inert, so focus moves to the first page
                    requestAnimationFrame(() => pagesRef.current?.querySelector('a')?.focus({ preventScroll: true }))
                  }}
                  aria-label="Back to menu"
                  tabIndex={open && view === 'notes' ? undefined : -1}
                  className={cn(
                    'group/back absolute top-0 left-0 flex size-10 cursor-pointer items-center justify-center rounded-full transition-opacity duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-content',
                    open && view === 'notes' ? 'opacity-100 delay-75' : 'opacity-0',
                  )}
                >
                  {/* As tall as the open X (two 16px lines crossed at 45°), with the same 1.5px stroke */}
                  <ChevronLeft className="size-[22.6px] translate-y-[4.75px] text-text-strong opacity-40 transition-opacity duration-150 group-hover/back:opacity-100 group-focus-visible/back:opacity-100" strokeWidth={1.5} absoluteStrokeWidth aria-hidden="true" />
                </button>
                <span
                  className={cn(
                    'translate-y-[4.75px] text-body text-text-strong transition-opacity duration-200',
                    open && view === 'notes' ? 'opacity-100 delay-75' : 'opacity-0',
                  )}
                >
                  Notes
                </span>
              </div>
              <div ref={notesListRef} className="max-h-[min(28rem,calc(100dvh-8rem))] overflow-y-auto overscroll-contain pl-4 pr-4">
                {menuNotes.map((note, index) => {
                  const url = `/notes/${note.slug}`
                  const isActive = pathname === url
                  const shown = open && view === 'notes'
                  return (
                    <Link
                      key={note.slug}
                      href={url}
                      prefetch={false}
                      tabIndex={shown ? undefined : -1}
                      onClick={() => setOpen(false)}
                      aria-current={isActive ? 'page' : undefined}
                      data-active={isActive || undefined}
                      // Leaving for the pages, the notes slide off to the right in the same order
                      style={{ transitionDelay: shown ? '75ms' : `${Math.min(index, 8) * 20}ms` }}
                      className={cn(
                        'flex items-baseline gap-3 py-1.5 text-body text-pretty transition-[color,opacity,translate] duration-200 ease-out motion-reduce:translate-x-0 motion-reduce:duration-0',
                        shown ? 'translate-x-0 opacity-100' : 'opacity-0',
                        !shown && view === 'pages' && 'translate-x-3',
                        isActive ? 'text-text-strong' : 'text-text-subtle hover:text-text-strong',
                      )}
                    >
                      <span className={`relative -top-px w-2 h-2 rounded-full shrink-0 ${isActive ? 'bg-current' : 'bg-transparent'}`} />
                      {note.title}
                    </Link>
                  )
                })}
                <Link
                  href="/notes"
                  prefetch={true}
                  tabIndex={open && view === 'notes' ? undefined : -1}
                  onClick={() => setOpen(false)}
                  onNavigate={(event) => onNavigate(event, '/notes')}
                  style={{ transitionDelay: open && view === 'notes' ? '75ms' : `${menuNotes.length * 20}ms` }}
                  className={cn(
                    'flex items-baseline gap-3 py-1.5 text-body text-text-subtle transition-[color,opacity,translate] duration-200 ease-out hover:text-text-strong motion-reduce:translate-x-0 motion-reduce:duration-0',
                    open && view === 'notes' ? 'translate-x-0 opacity-100' : 'opacity-0',
                    !(open && view === 'notes') && view === 'pages' && 'translate-x-3',
                  )}
                >
                  <span className="w-2 h-2 shrink-0" aria-hidden="true" />
                  View all
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
