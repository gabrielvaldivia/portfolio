'use client'

import {
  BriefcaseBusinessIcon,
  BrowserIcon,
  BubbleChatQuestionIcon,
  Camera01Icon,
  Clock01Icon,
  CustomerService01Icon,
  File02Icon,
  IdentityCardIcon,
  Image03Icon,
  Layers01Icon,
  Mic01Icon,
  Presentation01Icon,
  Setting06Icon,
  TimelineListIcon,
  UserMultiple02Icon,
} from '@hugeicons/core-free-icons'
import { Link, useNav, useStepNav } from '@payloadcms/ui'
import { usePathname } from 'next/navigation'
import type { IconSvgElement } from '@hugeicons/react'
import { useEffect, useLayoutEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'

import { getActiveSidebarItem, type AdminSidebarIcon, type AdminSidebarItem, type AdminSidebarSection, type AdminSidebarTab } from '@/lib/adminSidebar'

import { AdminHugeIcon } from './Hugeicons'

const icons: Record<AdminSidebarIcon, IconSvgElement> = {
  chat: BubbleChatQuestionIcon,
  clients: IdentityCardIcon,
  interviews: Mic01Icon,
  media: Image03Icon,
  notes: File02Icon,
  page: BrowserIcon,
  people: UserMultiple02Icon,
  photos: Camera01Icon,
  projects: BriefcaseBusinessIcon,
  recent: Clock01Icon,
  services: CustomerService01Icon,
  settings: Setting06Icon,
  sideProjects: Layers01Icon,
  talks: Presentation01Icon,
  timeline: TimelineListIcon,
}

const mobileNavMediaQuery = '(max-width: 768px)'
const swipeCloseDistance = 72
const swipeDirectionRatio = 1.2
const swipeIntentDistance = 8

function SidebarRow({ activeHref, item }: { activeHref?: string; item: AdminSidebarItem }) {
  return (
    <Link
      aria-current={activeHref === item.href ? 'page' : undefined}
      className={`custom-sidebar-nav__item${activeHref ? ' custom-sidebar-nav__item--active' : ''}`}
      href={item.href}
      prefetch={false}
    >
      <span className="custom-sidebar-nav__icon" aria-hidden="true">
        <AdminHugeIcon icon={icons[item.icon]} />
      </span>
      <span className="custom-sidebar-nav__label">{item.label}</span>
    </Link>
  )
}

/** Shows a row's tabs in the header, in place of the title the page sets there. */
function useHeaderTabs(tabs: AdminSidebarTab[] | undefined, activeHref: string | undefined) {
  const { setStepNav, stepNav } = useStepNav()
  const label = useMemo(() => tabs && (
    <span className="admin-header-tabs">
      {tabs.map((tab) => (
        <Link
          aria-current={tab.href === activeHref ? 'page' : undefined}
          className="admin-header-tabs__tab"
          href={tab.href}
          key={tab.href}
          prefetch={false}
        >
          {tab.label}
        </Link>
      ))}
    </span>
  ), [activeHref, tabs])

  // Each page sets its title after it mounts, so this runs again whenever the header changes.
  useLayoutEffect(() => {
    if (label && stepNav[0]?.label !== label) setStepNav([{ label }])
  }, [label, setStepNav, stepNav])
}

export function DashboardSidebarNavClient({ sections }: { sections: AdminSidebarSection[] }) {
  const pathname = usePathname()
  const active = getActiveSidebarItem(pathname, sections)
  const { navOpen, navRef, setNavOpen } = useNav()
  const [overlayRoot, setOverlayRoot] = useState<HTMLElement | null>(null)

  useHeaderTabs(active?.tabs, active?.href)

  useEffect(() => {
    setOverlayRoot(document.body)
  }, [])

  useEffect(() => {
    if (!navOpen || !window.matchMedia(mobileNavMediaQuery).matches) return

    const scrollContainer = navRef.current
    if (scrollContainer) scrollContainer.scrollTop = 0
  }, [navOpen, navRef])

  useEffect(() => {
    const scrollContainer = navRef.current
    const navElement = scrollContainer?.closest<HTMLElement>('.nav')
    if (!scrollContainer || !navElement) return

    let activePointerId: number | null = null
    let gestureAxis: 'horizontal' | 'vertical' | null = null
    let startX = 0
    let startY = 0

    const resetGesture = () => {
      activePointerId = null
      gestureAxis = null
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (
        event.pointerType !== 'touch' ||
        !window.matchMedia(mobileNavMediaQuery).matches ||
        !navElement.classList.contains('nav--nav-open')
      ) {
        return
      }

      activePointerId = event.pointerId
      startX = event.clientX
      startY = event.clientY
      gestureAxis = null
      scrollContainer.setPointerCapture(event.pointerId)
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerId !== activePointerId) return

      const distanceX = event.clientX - startX
      const distanceY = event.clientY - startY

      if (
        !gestureAxis &&
        Math.max(Math.abs(distanceX), Math.abs(distanceY)) >= swipeIntentDistance
      ) {
        gestureAxis = Math.abs(distanceX) > Math.abs(distanceY) ? 'horizontal' : 'vertical'
      }
    }

    const handlePointerUp = (event: PointerEvent) => {
      if (event.pointerId !== activePointerId) return

      const distanceX = event.clientX - startX
      const distanceY = event.clientY - startY
      const isRightwardSwipe =
        gestureAxis === 'horizontal' &&
        distanceX >= swipeCloseDistance &&
        distanceX > Math.abs(distanceY) * swipeDirectionRatio

      if (isRightwardSwipe) setNavOpen(false)
      resetGesture()
    }

    scrollContainer.addEventListener('pointerdown', handlePointerDown)
    scrollContainer.addEventListener('pointermove', handlePointerMove)
    scrollContainer.addEventListener('pointerup', handlePointerUp)
    scrollContainer.addEventListener('pointercancel', resetGesture)

    return () => {
      scrollContainer.removeEventListener('pointerdown', handlePointerDown)
      scrollContainer.removeEventListener('pointermove', handlePointerMove)
      scrollContainer.removeEventListener('pointerup', handlePointerUp)
      scrollContainer.removeEventListener('pointercancel', resetGesture)
    }
  }, [navRef, setNavOpen])

  return (
    <>
      {overlayRoot && navOpen
        ? createPortal(
            <button
              aria-label="Close admin navigation"
              className="admin-sidebar-scrim"
              onClick={() => setNavOpen(false)}
              type="button"
            />,
            overlayRoot,
          )
        : null}
      <nav className="custom-sidebar-nav" aria-label="CMS navigation">
        <h2 className="custom-sidebar-nav__title">Admin</h2>
        {sections.map((section) => (
          <section
            aria-labelledby={section.label ? `custom-sidebar-nav-section-${section.id}` : undefined}
            className="custom-sidebar-nav__section"
            key={section.id}
          >
            {section.label ? (
              <h3 className="custom-sidebar-nav__section-title" id={`custom-sidebar-nav-section-${section.id}`}>
                {section.label}
              </h3>
            ) : null}
            {section.items.map((item) => (
              <SidebarRow activeHref={item.id === active?.id ? active.href : undefined} item={item} key={item.id} />
            ))}
          </section>
        ))}
      </nav>
    </>
  )
}
