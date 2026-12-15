'use client'


import Link from 'next/link'
import { useRef, useState } from 'react'
import { useVisiblePathname } from '@/lib/useVisiblePathname'
import { SocialIcon } from './Icons'
import { useScrambleText } from '@/lib/useScrambleText'

const ALTERNATE_COPYRIGHT = '© Copyright is a fallacy'
const FOOTER_TEXT_LINK_CLASS =
  'font-mono text-[13px] tablet:text-sm uppercase tracking-[-0.03em] text-text-muted transition-colors duration-150 hover:text-text-strong focus-visible:text-text-strong focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-content'
const FOOTER_LINKS = [
  { label: 'Activity', href: '/activity' },
  { label: 'Chat', href: '/chat' },
  { label: 'Credits', href: '/credits' },
]

export type FooterLink = { label: string; href: string }

type FooterSocialLink = {
  platform: string
  url: string
}

export function Footer({
  copyright,
  email,
  links = FOOTER_LINKS,
  socialLinks,
}: {
  copyright?: string
  email: string
  links?: FooterLink[]
  socialLinks: FooterSocialLink[]
}) {
  const pathname = useVisiblePathname()
  const year = new Date().getFullYear()
  const original = copyright || `© Copyright ${year}`
  const [flipped, setFlipped] = useState(false)
  const [displayedCopyright, scrambleCopyrightTo] = useScrambleText(original)
  const flippedRef = useRef(false)
  const footerSocialLinks = [
    { platform: 'Email', url: `mailto:${email}` },
    ...socialLinks,
  ]

  const handleCopyrightClick = () => {
    const nextFlipped = !flippedRef.current
    flippedRef.current = nextFlipped
    setFlipped(nextFlipped)
    scrambleCopyrightTo(nextFlipped ? ALTERNATE_COPYRIGHT : original)
  }

  if (pathname.startsWith('/chat') || pathname === '/timeline') return null

  // Case studies pin a sidebar to the left edge from the wide breakpoint; the full-width footer slides over it.
  const overCaseSidebar = /^\/work\/[^/]+\/?$/.test(pathname)

  return (
    <footer className={`pt-5 pb-5 tablet:pb-10 ${overCaseSidebar ? 'wide:relative wide:z-10 wide:bg-background' : ''}`}>
      <div className="w-full px-5 tablet:px-10">
        <div className="flex flex-col items-center gap-5 tablet:grid tablet:grid-cols-3 tablet:items-center">
          <div className="tablet:justify-self-start">
            <button
              type="button"
              aria-pressed={flipped}
              className="block cursor-pointer select-none text-center tablet:text-left font-mono text-[13px] tablet:text-sm uppercase tracking-[-0.03em] text-text-muted transition-colors duration-150 hover:text-text-strong focus-visible:text-text-strong focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-content"
              onClick={handleCopyrightClick}
            >
              <span className="sr-only">
                {flipped ? ALTERNATE_COPYRIGHT : original}
              </span>
              <span aria-hidden="true" className="inline-grid">
                <span className="invisible col-start-1 row-start-1 whitespace-pre">
                  {original.length > ALTERNATE_COPYRIGHT.length ? original : ALTERNATE_COPYRIGHT}
                </span>
                <span className="col-start-1 row-start-1 whitespace-pre">
                  {displayedCopyright}
                </span>
              </span>
            </button>
          </div>

          <div className="order-3 flex items-center gap-4 tablet:order-none tablet:justify-self-center">
            {footerSocialLinks.map((link) => (
              <a
                key={`${link.platform}:${link.url}`}
                href={link.url}
                target={link.url.startsWith('mailto:') ? undefined : '_blank'}
                rel={link.url.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
                aria-label={link.platform}
                className="flex size-5 items-center justify-center text-text-muted transition-colors duration-150 hover:text-text-strong focus-visible:text-text-strong focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-content"
              >
                <span aria-hidden="true">
                  <SocialIcon platform={link.platform} />
                </span>
              </a>
            ))}
          </div>

          <nav
            aria-label="Footer"
            className="order-2 flex items-center gap-4 tablet:order-none tablet:justify-self-end"
          >
            {links.map((link) => (
              /^https?:\/\//.test(link.href) ? (
                <a key={link.href} href={link.href} className={FOOTER_TEXT_LINK_CLASS}>
                  {link.label}
                </a>
              ) : (
                <Link
                  key={link.href}
                  href={link.href}
                  className={FOOTER_TEXT_LINK_CLASS}
                >
                  {link.label}
                </Link>
              )
            ))}
          </nav>
        </div>
      </div>
    </footer>
  )
}
