import { ReadingColumn } from '@/components/ReadingColumn'
import { RichText } from '@/components/RichText'
import type { getAboutPortraits } from '@/lib/aboutBio'
import { cn } from '@/lib/cn'
import { withoutOrphans, withSmartPunctuation } from '@/lib/smartPunctuation'
import type { contactLinks } from '@/lib/socialLinks'

type Portraits = ReturnType<typeof getAboutPortraits>

/** A small size of the portrait, sharp enough for the avatar's close crop. */
function avatarUrl(image: Portraits['image']) {
  return image.sizes?.small?.url || image.url
}

/**
 * The portrait, cropped from the waist-up photo to the face. Its 0.5px stroke is one
 * physical pixel on retina screens; on the rest, browsers round it up to one.
 */
function Avatar({ image, darkImage }: Portraits) {
  return (
    <div className="relative size-16 overflow-hidden rounded-full after:absolute after:inset-0 after:rounded-full after:border-[0.5px] after:border-border min-[600px]:size-20">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcSet={avatarUrl(darkImage)} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={avatarUrl(image)}
          alt={image.alt || 'Portrait of Gabriel Valdivia'}
          className="size-full origin-[51%_29%] scale-[2.5] object-cover object-top"
        />
      </picture>
    </div>
  )
}

/** gabrielvaldivia.com's Home and About: the portrait, the intro, then the bio, in the column notes are read in. */
export function PersonalIntro({ siteName, text, bio, links = [], portraits, home, className }: {
  siteName: string
  text: unknown
  /** Set like the body of a note. */
  bio?: unknown
  /** Home has no footer, so it lists these below the bio. */
  links?: ReturnType<typeof contactLinks>
  portraits: Portraits
  /** Hides the site name and footer; see globals.css. */
  home?: boolean
  className?: string
}) {
  return (
    <section id="intro" data-personal-home={home || undefined} aria-labelledby="intro-heading" className={cn('scroll-mt-0', className)}>
      <ReadingColumn>
        <h1 id="intro-heading" className="sr-only">{siteName}</h1>
        <Avatar {...portraits} />
        <div className="personal-intro-text mt-6 min-[600px]:mt-8"><RichText data={text} /></div>
        {Boolean(bio) && <div className="longform-body pt-6 min-[600px]:pt-8"><RichText data={withoutOrphans(withSmartPunctuation(bio))} /></div>}
        {links.length > 0 && (
          // Set like the footer's text links
          <nav aria-label="Contact" className="flex flex-wrap gap-x-5 gap-y-2 pt-8 min-[600px]:pt-10">
            {links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                {...(link.external && { target: '_blank', rel: 'noopener noreferrer' })}
                className="font-mono text-[13px] uppercase tracking-[-0.03em] text-text-muted transition-colors duration-150 hover:text-text-strong focus-visible:text-text-strong focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-content min-[600px]:text-sm"
              >
                {link.label}
              </a>
            ))}
          </nav>
        )}
      </ReadingColumn>
    </section>
  )
}
