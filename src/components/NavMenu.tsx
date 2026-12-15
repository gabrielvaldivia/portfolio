'use client'

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { useVisiblePathname } from '@/lib/useVisiblePathname'
import { cn } from '@/lib/cn'
import { orderPersonalNavigationItems, orderStudioNavigationItems } from '@/lib/siteNavigation'
import { PERSONAL_SITE, type SiteKey } from '@/lib/sites'
import type { MenuList } from '@/lib/yearList'

type NavMenuPage = {
  label: string
  url: string
}

const fallbackPages: NavMenuPage[] = [{ label: 'Home', url: '/' }]

/** valdivia.works spells out its pages at the top on desktop. gabrielvaldivia.com shows only the menu button. */
const expandedDesktopPagePool = [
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

export function NavMenu({ pages, lists = [], site = 'personal' }: { pages?: NavMenuPage[]; lists?: MenuList[]; site?: SiteKey }) {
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
  const menuButtonOnly = site === 'personal'
  const currentShortcutUrl = shortcutPathname === '/'
    ? '/'
    : expandedDesktopPagePool.find((page) => isNavPageActive(shortcutPathname, page.url))?.url
  const desktopPages = expandedDesktopPagePool
    .filter((page) => page.url !== currentShortcutUrl)
    .slice(0, 3)
    // Offsets count from the menu button, so a shorter row takes the last ones.
    .map((page, index, shown) => ({
      ...page,
      collapseOffset: expandedDesktopCollapseOffsets[index + expandedDesktopCollapseOffsets.length - shown.length],
    }))
  const expandedControlsHidden = expandedNavHidden || open

  const handleMenuNavigate = (event: { preventDefault: () => void }, url: string) => {
    if (url !== '/' || pathname !== '/') return

    event.preventDefault()
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }

  useEffect(() => {
    if (menuButtonOnly) return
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
  }, [menuButtonOnly])

  return (
    <>
      {/* Desktop — top right */}
      <nav
        className={cn('fixed top-0 right-0 z-50 hidden tablet:block p-10', !isChat && 'site-nav')}
        style={isChat ? { transform: 'translateY(var(--chat-viewport-top, 0px))' } : undefined}
      >
        <div className={cn('relative flex items-center justify-end', isChat && 'chat-nav-content')}>
          {!menuButtonOnly && (
            <>
              <div
                aria-hidden={expandedControlsHidden}
                inert={expandedControlsHidden ? true : undefined}
                className={cn(
                  'absolute right-16 top-0 flex h-10 items-center gap-6 whitespace-nowrap',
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
                  'group absolute right-0 top-0 flex h-10 origin-right items-center rounded-sm text-body text-text-strong transition-[opacity,transform] duration-200 ease-out motion-reduce:duration-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-content',
                  expandedControlsHidden && 'pointer-events-none',
                )}
              >
                <span className="text-text-muted transition-colors duration-150 group-hover:text-text-strong group-focus-visible:text-text-strong">
                  More
                </span>
              </button>
            </>
          )}

          <MorphMenu
            open={open}
            setOpen={setOpen}
            title={menuButtonOnly ? PERSONAL_SITE.name : undefined}
            pages={navPages}
            lists={lists}
            hydrated={hydrated}
            pathname={pathname}
            onNavigate={handleMenuNavigate}
            visible={menuButtonOnly || expandedControlsHidden}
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
            title={menuButtonOnly ? PERSONAL_SITE.name : undefined}
            pages={navPages}
            lists={lists}
            hydrated={hydrated}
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

// A step below the page's body text, which the tighter menu would otherwise look larger than
const menuText = 'text-[16px] leading-[1.4] tablet:text-[18px]'
// Chevrons are drawn as tall as the open X (two 16px lines crossed at 45°), with its 1.5px
// stroke. The arrow fills a square, so it is drawn about a quarter smaller to look the same size.
const menuChevron = { className: 'size-[22px] shrink-0', strokeWidth: 1.5, absoluteStrokeWidth: true, 'aria-hidden': true } as const
const menuArrow = { ...menuChevron, className: 'size-[19px] shrink-0' } as const
// Centers a row's icon under the X without the row growing to fit it. The icon is opaque and this
// fades to the label's tone, so the arrow's strokes don't darken where they cross.
const menuIconSlot = 'ml-auto flex size-4 shrink-0 translate-y-px items-center justify-center text-text-strong transition-opacity duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover/row:opacity-100 motion-reduce:duration-0'

// Rows transition color, opacity and translate. Only the last two wait their turn, so hovering answers at once.
const rowDelay = (ms: number) => ({ transitionDelay: `0ms, ${ms}ms, ${ms}ms` })

const MAX_LIST_ITEMS = 9
const PAGES_VIEW = 'pages'

/** The newest entries, keeping the page being read in the list if it's older. */
function getMenuItems(items: MenuList['items'], pathname: string | null) {
  const activeIndex = items.findIndex((item) => item.url === pathname)
  return activeIndex >= MAX_LIST_ITEMS
    ? [...items.slice(0, MAX_LIST_ITEMS - 1), items[activeIndex]]
    : items.slice(0, MAX_LIST_ITEMS)
}

function MorphMenu({
  open,
  setOpen,
  title,
  pages,
  lists,
  hydrated,
  pathname,
  onNavigate,
  visible = true,
}: {
  open: boolean
  setOpen: (open: boolean) => void
  /** gabrielvaldivia.com's name, above its pages. valdivia.works keeps its smaller menu without one. */
  title?: string
  pages: NavMenuPage[]
  lists: MenuList[]
  hydrated: boolean
  pathname: string
  onNavigate: (event: { preventDefault: () => void }, url: string) => void
  visible?: boolean
}) {
  // A page with a list slides over to it, and back returns to the pages. Views
  // are named by their list's url. On a note or project, the menu opens on the
  // list it belongs to.
  const homeView = lists.find((list) => list.items.length > 0 && pathname.startsWith(`${list.url}/`))?.url ?? PAGES_VIEW
  const [view, setView] = useState(PAGES_VIEW)
  // After moving between views, rows arrive one after another
  const [cascaded, setCascaded] = useState(false)
  const [size, setSize] = useState<{ width: number; height: number } | null>(null)
  const viewsRef = useRef<HTMLDivElement>(null)
  const getViewElement = (name: string) => viewsRef.current?.querySelector<HTMLElement>(`[data-menu-view="${name}"]`)

  const showView = (next: string) => {
    const previous = view
    setCascaded(true)
    setView(next)
    // The control just used goes inert, so focus moves to its counterpart
    requestAnimationFrame(() => {
      getViewElement(next)
        ?.querySelector<HTMLElement>(next === PAGES_VIEW ? `[data-opens="${previous}"]` : 'button')
        ?.focus({ preventScroll: true })
    })
  }

  // Closed, the menu goes back to where it opens: at once if it hasn't been
  // open, otherwise once it has finished closing
  const wasOpen = useRef(false)
  useEffect(() => {
    if (open) { wasOpen.current = true; return }
    const reset = () => { setView(homeView); setCascaded(false) }
    if (!wasOpen.current) return reset()
    const id = window.setTimeout(() => { wasOpen.current = false; reset() }, 300)
    return () => window.clearTimeout(id)
  }, [open, homeView])

  useLayoutEffect(() => {
    const el = getViewElement(view)
    if (!el) return
    const measure = () => setSize((current) => (
      current?.width === el.offsetWidth && current.height === el.offsetHeight ? current : { width: el.offsetWidth, height: el.offsetHeight }
    ))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [view, lists])

  // Opening on a long list, the current page is in view
  useEffect(() => {
    if (!open || view === PAGES_VIEW) return
    const list = getViewElement(view)?.querySelector<HTMLElement>('[data-menu-items]')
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
          ref={viewsRef}
          className="relative overflow-hidden transition-[width,height] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:duration-0"
          style={size ? { width: size.width, height: size.height } : undefined}
        >
          {/* With a title, the last page's text sits as far from the bottom as from the left */}
          <div
            data-menu-view={PAGES_VIEW}
            aria-hidden={view !== PAGES_VIEW}
            inert={view === PAGES_VIEW ? undefined : true}
            className={cn('flex flex-col pl-4', title ? 'min-w-[264px] pr-[16.5px] pb-5' : 'min-w-[200px] pt-[4px] pr-12 pb-2', (size || view !== PAGES_VIEW) && 'absolute top-0 left-0')}
          >
            {title && (
              // Starts where the dots do, level with the X
              <div className="mb-3 flex h-10 items-center">
                <span
                  className={cn(
                    'translate-y-[3px] whitespace-nowrap text-text-strong transition-opacity duration-200',
                    menuText,
                    open && view === PAGES_VIEW ? 'opacity-100 delay-75' : 'opacity-0',
                  )}
                >
                  {title}
                </span>
              </div>
            )}
            {pages.map((page, index) => {
              const isActive = isNavPageActive(pathname, page.url)
              const shown = open && view === PAGES_VIEW
              const opensList = lists.some((list) => list.url === page.url && list.items.length > 0)
              const rowProps = {
                tabIndex: shown ? undefined : -1,
                // Back from a list, the pages arrive from the left, one after another; leaving for one, they go back that way
                style: rowDelay(shown ? (cascaded ? 60 + index * 40 : 75) : (view !== PAGES_VIEW ? index * 20 : 0)),
                className: cn(
                  'group/row flex cursor-pointer items-center gap-2 whitespace-nowrap py-1.5 text-left transition-[color,opacity,translate] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:translate-x-0 motion-reduce:duration-0',
                  title ? menuText : 'text-body',
                  shown ? 'translate-x-0 opacity-100' : 'opacity-0',
                  !shown && view !== PAGES_VIEW && '-translate-x-3',
                  isActive ? 'text-text-strong' : 'text-text-subtle hover:text-text-strong',
                ),
              }
              const iconSlot = cn(menuIconSlot, !isActive && 'opacity-40')
              const label = (
                <>
                  <span className={`w-2 h-2 rounded-full shrink-0 ${isActive ? 'bg-current' : 'bg-transparent'}`} />
                  {page.label}
                </>
              )

              return opensList ? (
                <button key={page.url} type="button" data-opens={page.url} onClick={() => showView(page.url)} {...rowProps}>
                  {label}
                  <span className={iconSlot}><ChevronRight {...menuChevron} /></span>
                </button>
              ) : (
                <Link
                  key={page.url}
                  href={page.url}
                  prefetch={true}
                  onClick={() => setOpen(false)}
                  onNavigate={(event) => onNavigate(event, page.url)}
                  aria-current={isActive ? 'page' : undefined}
                  {...rowProps}
                >
                  {label}
                  {/* The arrow marks the link to the other site */}
                  {!page.url.startsWith('/') && <span className={iconSlot}><ArrowUpRight {...menuArrow} /></span>}
                </Link>
              )
            })}
          </div>

          {lists.filter((list) => list.items.length > 0).map((list) => {
            const current = view === list.url
            const shown = open && current
            const items = getMenuItems(list.items, hydrated ? pathname : null)
            // Entries arrive from the right, one after another, and slide off the same way
            const rowStyle = (index: number) => rowDelay(shown ? (cascaded ? 60 + index * 40 : 75) : index * 20)
            const rowClassName = (isActive: boolean) => cn(
              'flex items-baseline gap-3 py-1.5 text-pretty transition-[color,opacity,translate] ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:translate-x-0 motion-reduce:duration-0',
              menuText,
              shown ? 'translate-x-0 opacity-100 duration-300' : 'opacity-0 duration-200',
              !shown && !current && 'translate-x-3',
              isActive ? 'text-text-strong' : 'text-text-subtle hover:text-text-strong',
            )

            return (
              <div
                key={list.url}
                data-menu-view={list.url}
                aria-hidden={!current}
                inert={current ? undefined : true}
                className="absolute top-0 left-0 flex w-[min(288px,calc(100vw-32px))] flex-col pb-2"
              >
                {/* The title starts where the entries do, level with the chevron */}
                <div className="relative mb-3 flex h-10 items-center pl-9">
                  <button
                    type="button"
                    onClick={() => showView(PAGES_VIEW)}
                    aria-label="Back to menu"
                    tabIndex={shown ? undefined : -1}
                    className={cn(
                      'group/back absolute top-0 left-0 flex size-10 cursor-pointer items-center justify-center rounded-full transition-opacity duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-content',
                      shown ? 'opacity-100 delay-75' : 'opacity-0',
                    )}
                  >
                    <span className="translate-y-[4.5px] text-text-strong opacity-40 transition-opacity duration-150 group-hover/back:opacity-100 group-focus-visible/back:opacity-100">
                      <ChevronLeft {...menuChevron} />
                    </span>
                  </button>
                  <span
                    className={cn(
                      'translate-y-[3px] text-text-strong transition-opacity duration-200',
                      menuText,
                      shown ? 'opacity-100 delay-75' : 'opacity-0',
                    )}
                  >
                    {list.title}
                  </span>
                </div>
                <div data-menu-items className="max-h-[min(28rem,calc(100dvh-8rem))] overflow-x-hidden overflow-y-auto overscroll-contain pl-4 pr-4">
                  {items.map((item, index) => {
                    const isActive = hydrated && pathname === item.url
                    const external = !item.url.startsWith('/')
                    return (
                      <Link
                        key={item.url}
                        href={item.url}
                        prefetch={false}
                        // Talks and interviews are on other sites, as on their own pages
                        target={external ? '_blank' : undefined}
                        rel={external ? 'noopener noreferrer' : undefined}
                        tabIndex={shown ? undefined : -1}
                        onClick={() => setOpen(false)}
                        aria-current={isActive ? 'page' : undefined}
                        data-active={isActive || undefined}
                        style={rowStyle(index)}
                        className={rowClassName(isActive)}
                      >
                        <span className={`relative -top-px w-2 h-2 rounded-full shrink-0 ${isActive ? 'bg-current' : 'bg-transparent'}`} />
                        {item.title}
                      </Link>
                    )
                  })}
                  <Link
                    href={list.url}
                    prefetch={true}
                    tabIndex={shown ? undefined : -1}
                    onClick={() => setOpen(false)}
                    aria-current={pathname === list.url ? 'page' : undefined}
                    style={rowStyle(items.length)}
                    className={rowClassName(false)}
                  >
                    <span className="w-2 h-2 shrink-0" aria-hidden="true" />
                    View all
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
