import Link from 'next/link'
import { PayloadImage } from '@/components/PayloadImage'
import { cn } from '@/lib/cn'
import type { ResponsiveImageMedia } from '@/lib/responsiveImage'

type Props = {
  title: string
  slug: string
  subtitle?: string
  featuredImage?: ResponsiveImageMedia
  href?: string
  icon?: React.ReactNode
  priority?: boolean
  /** Rendered width hint; defaults to the responsive grid. */
  sizes?: string
  /** `compact` keeps the Work page card's proportions at about half its width. */
  variant?: 'default' | 'hero' | 'compact'
  tabIndex?: number
  emphasizeHover?: boolean
  /** Heading level for the title; use 2 when the card sits directly under the page h1. */
  headingLevel?: 2 | 3
}

export function ProjectCard({ title, slug, subtitle, featuredImage, href, icon, priority, sizes = '(max-width: 810px) 100vw, (max-width: 1280px) 50vw, 33vw', variant = 'default', tabIndex, emphasizeHover = false, headingLevel = 3 }: Props) {
  const isHero = variant === 'hero'
  const isCompact = variant === 'compact'
  const Heading = headingLevel === 2 ? 'h2' : 'h3'

  return (
    <Link
      href={href || `/work/${slug}`}
      tabIndex={tabIndex}
      className={cn(
        'group block tablet:p-2',
        isHero && 'h-full',
        emphasizeHover &&
          'rounded-[20px] transition-transform duration-200 ease-out hover:scale-[1.025] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-content motion-reduce:transition-none motion-reduce:hover:scale-100 tablet:rounded-[30px] desktop:rounded-[40px]',
      )}
    >
      <div
        className={cn(
          'flex flex-col overflow-hidden rounded-[20px] bg-background-alt transition-colors duration-150 ease-out tablet:rounded-[30px] desktop:rounded-[40px]',
          emphasizeHover
            ? 'group-hover:bg-background-alt-strong-hover'
            : 'group-hover:bg-alt-hover',
          isHero && 'h-full',
          isCompact && 'aspect-[9/11] tablet:rounded-[24px] desktop:aspect-[7/9] desktop:rounded-[30px]',
        )}
      >
        {/* Project image */}
        <div
          className={cn(
            'relative overflow-hidden',
            isHero || isCompact ? 'min-h-0 flex-1' : 'aspect-square',
          )}
        >
          {icon ? (
            <div className="absolute inset-0 flex items-center justify-center p-16 text-text-strong">
              {icon}
            </div>
          ) : featuredImage?.url ? (
            <PayloadImage
              media={featuredImage}
              alt={featuredImage.alt || title}
              fill
              className={cn(
                isCompact ? 'object-contain' : 'object-cover',
                !emphasizeHover && 'transition-transform duration-500 group-hover:scale-[1.03]',
              )}
              sizes={sizes}
              priority={priority}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-text-body text-lg">{title}</span>
            </div>
          )}
        </div>
        {/* Title and description */}
        <div className={cn('shrink-0', isCompact ? 'p-4 pt-2 desktop:p-5 desktop:pt-3' : 'p-5 tablet:p-7')}>
          <Heading className={cn('text-text-strong', isCompact ? 'text-body' : 'heading-4')}>
            {title}
          </Heading>
          {subtitle && <p className={cn('text-text-muted text-caption', isCompact && 'min-h-[2lh] min-[1440px]:min-h-0')} style={{ marginTop: isCompact ? '2px' : '8px' }}>{subtitle}</p>}
        </div>
      </div>
    </Link>
  )
}
