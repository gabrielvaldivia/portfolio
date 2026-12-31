'use client'

import Link from 'next/link'
import { animate, useInView, useReducedMotion, type AnimationPlaybackControls } from 'motion/react'
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { PayloadImage } from '@/components/PayloadImage'
import { HeroProjectPills } from '@/components/HeroProjectPills'
import { Testimonial } from '@/components/Testimonial'
import { cn } from '@/lib/cn'
import type { resolveHeroTestimonial } from '@/lib/heroTestimonial'
import type { ResponsiveImageMedia } from '@/lib/responsiveImage'

// The CMS copy of Dex is 1400px wide; use the 3000px hero asset for large cards.
const DEX_HERO_IMAGE: ResponsiveImageMedia = {
  url: '/hero/dex.webp',
  width: 3000,
  height: 1687,
  mimeType: 'image/webp',
}

// On phones Kale turns all the way around. The video is 800px wide and portrait, too small for the wider cards.
const KALE_PHONE_VIDEO = { src: '/hero/kale-turntable.mp4', poster: '/hero/kale-turntable.webp' }

// Phones crop to the middle. Wider cards shift the screens up and left, keeping the edges covered.
const heroMediaClassName = 'object-cover tablet:origin-bottom-right tablet:scale-[1.15]'

type Project = {
  id: string
  title: string
  slug: string
  subtitle?: string
  pills?: string[]
  featuredImage?: ResponsiveImageMedia
  testimonial?: ReturnType<typeof resolveHeroTestimonial>
}

function ProjectVideo({ src, poster, className }: { src: string; poster?: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const visible = useInView(ref, { amount: 0.25 })
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    const video = ref.current
    if (!video) return
    // Mute before attaching the source, so mobile Safari never claims the device's audio.
    video.defaultMuted = true
    video.muted = true
    video.volume = 0
    // Nothing downloads while this screen size hides the video.
    if (!video.getClientRects().length || video.getAttribute('src') === src) return
    if (poster) video.poster = poster
    video.src = src
  }, [src, poster, visible])

  useEffect(() => {
    const video = ref.current
    if (!video) return
    if (visible && !reducedMotion) void video.play().catch(() => {})
    else video.pause()
  }, [src, visible, reducedMotion])

  return <video ref={ref} muted playsInline loop disablePictureInPicture disableRemotePlayback preload="metadata" aria-hidden="true" className={cn('size-full', heroMediaClassName, 'tablet:object-[60%_50%]', className)} />
}

/** Ends the row with a way to all the projects. It stays last however the projects are shuffled. */
function IndexCard() {
  return (
    <Link
      href="/work"
      data-project-card
      draggable={false}
      className="hero-project-strip-card hero-project-strip-index group relative min-w-0 shrink-0 overflow-hidden rounded-xl bg-background-alt transition-colors duration-150 ease-out hover:bg-alt-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-content tablet:rounded-2xl"
    >
      <div className="flex aspect-square items-center justify-center pb-16 text-text-strong tablet:pb-20">
        <svg className="w-3/5" viewBox="0 0 200 200" fill="none" aria-hidden="true"><path d="M21 31C15.477 31 11 35.477 11 41V159C11 164.523 15.477 169 21 169H179C184.523 169 189 164.523 189 159V61.361C189 55.838 184.523 51.361 179 51.361H84.081C83.022 51.361 82.006 50.94 81.256 50.192L64.947 33.921C63.072 32.05 60.532 31 57.884 31H21Z" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" /></svg>
      </div>
      <div className="pointer-events-none absolute inset-x-5 bottom-5 tablet:inset-x-8 tablet:bottom-8">
        <h2 className="hero-project-title text-balance text-text-strong">Index</h2>
        <p className="mt-1 text-pretty text-text-muted tablet:mt-2">View all projects</p>
      </div>
    </Link>
  )
}

/** The featured projects in a row that scrolls sideways. Each card lays its title and subtitle over the image; wider screens add the pills and a testimonial. */
export function HeroProjectStrip({ projects }: { projects: Project[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const [shuffledProjects, setShuffledProjects] = useState<Project[] | null>(null)
  const displayProjects = shuffledProjects ?? projects
  const reducedMotion = useReducedMotion()
  const drag = useRef<{ x: number; left: number; active: boolean } | null>(null)
  const suppressClick = useRef(false)
  const animation = useRef<AnimationPlaybackControls | null>(null)

  useEffect(() => () => { animation.current?.stop() }, [])

  useLayoutEffect(() => {
    // Reordering the cards can make scroll anchoring keep a moved card in view.
    // Start each new project order at the first card.
    ref.current?.scrollTo({ left: 0, behavior: 'instant' })
  }, [displayProjects])

  useEffect(() => {
    const shuffled = [...projects]
    for (let index = shuffled.length - 1; index > 0; index--) {
      const randomIndex = Math.floor(Math.random() * (index + 1))
      ;[shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]]
    }
    setShuffledProjects(shuffled)
  }, [projects])

  const getSnapPoints = (track: HTMLDivElement) => {
    const cards = [...track.querySelectorAll<HTMLElement>('[data-project-card]')]
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth)
    const trackLeft = track.getBoundingClientRect().left
    const points = cards.map((card, index) => {
      if (index === 0) return 0
      if (index === cards.length - 1) return maxScroll
      const left = card.getBoundingClientRect().left - trackLeft + track.scrollLeft
      return Math.max(0, Math.min(left + card.clientWidth / 2 - track.clientWidth / 2, maxScroll))
    })
    const step = cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : 0
    return { points, step }
  }

  const finishDrag = (event: PointerEvent<HTMLDivElement>) => {
    const current = drag.current
    drag.current = null
    const track = ref.current
    if (!track || !current?.active) return
    if (track.hasPointerCapture(event.pointerId)) track.releasePointerCapture(event.pointerId)
    track.style.cursor = ''
    const { points: snapPoints, step } = getSnapPoints(track)
    const distance = current.left - track.scrollLeft
    const startIndex = snapPoints.reduce((closest, point, index) =>
      Math.abs(point - current.left) < Math.abs(snapPoints[closest] - current.left) ? index : closest, 0)
    const crossedThreshold = Math.abs(distance) > Math.min(80, step * 0.15)
    const pages = crossedThreshold ? Math.max(1, Math.round(Math.abs(distance) / step)) : 0
    const index = startIndex - Math.sign(distance) * pages
    const target = snapPoints[Math.max(0, Math.min(index, snapPoints.length - 1))] ?? 0
    const restoreSnap = () => { track.style.scrollSnapType = '' }
    if (!step || reducedMotion) {
      track.scrollLeft = target || 0
      restoreSnap()
      return
    }
    animation.current = animate(track.scrollLeft, target, {
      duration: 0.45,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: left => { track.scrollLeft = left },
      onComplete: restoreSnap,
    })
  }

  return (
    <section aria-label="Featured projects" className="hero-project-strip">
      <div
        ref={ref}
        role="region"
        aria-label="Scroll through featured projects"
        tabIndex={0}
        className="hero-project-strip-viewport relative cursor-grab overflow-x-auto overscroll-x-contain snap-x snap-mandatory scrollbar-hide focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-content"
        onPointerDown={event => {
          if (event.pointerType !== 'mouse' || event.button !== 0) return
          animation.current?.stop()
          event.currentTarget.style.scrollSnapType = ''
          suppressClick.current = false
          drag.current = { x: event.clientX, left: event.currentTarget.scrollLeft, active: false }
        }}
        onPointerMove={event => {
          const current = drag.current
          if (!current) return
          const distance = event.clientX - current.x
          if (!current.active && Math.abs(distance) < 6) return
          if (!current.active) {
            current.active = true
            suppressClick.current = true
            event.currentTarget.setPointerCapture(event.pointerId)
            event.currentTarget.style.scrollSnapType = 'none'
            event.currentTarget.style.cursor = 'grabbing'
          }
          event.preventDefault()
          event.currentTarget.scrollLeft = current.left - distance
        }}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onLostPointerCapture={finishDrag}
        onPointerLeave={() => { if (!drag.current?.active) drag.current = null }}
        onClickCapture={event => {
          if (!suppressClick.current || event.detail === 0) return
          event.preventDefault()
          event.stopPropagation()
          suppressClick.current = false
        }}
        onDragStart={event => event.preventDefault()}
      >
        {/* Phones wait for the shuffle, so the first card never changes in view. */}
        <div className={cn('hero-project-strip-track flex items-start select-none', !shuffledProjects && 'max-tablet:invisible')}>
          {displayProjects.map((project, index) => {
            const media = project.slug === 'dex' && project.featuredImage?.url?.endsWith('/dex.webp')
              ? DEX_HERO_IMAGE
              : project.featuredImage
            const phoneVideo = project.slug === 'kale' ? KALE_PHONE_VIDEO : undefined
            const video = media?.mimeType?.startsWith('video/') || /\.(mp4|webm|mov)(\?|$)/i.test(media?.url || '')
            return (
              <Link
                key={project.id}
                href={`/work/${project.slug}`}
                data-project-card
                draggable={false}
                className="hero-project-strip-card group relative min-w-0 shrink-0 overflow-hidden rounded-xl bg-background-alt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-content tablet:rounded-2xl"
              >
                <div className="relative aspect-square overflow-hidden tablet:aspect-[3/2]">
                  {phoneVideo && <ProjectVideo {...phoneVideo} className="tablet:hidden" />}
                  <div className={phoneVideo ? 'size-full max-tablet:hidden' : 'contents'}>
                    {media?.url ? video ? <ProjectVideo src={media.url} /> : (
                      <PayloadImage media={media} alt={media.alt || project.title} fill draggable={false} className={cn(heroMediaClassName, project.slug === 'dex' ? 'tablet:object-[35%_50%]' : 'tablet:object-[60%_50%]')} sizes="(min-width: 810px) min(124.2vw, 207vh), calc(160vw - 64px)" priority={index === 0 && !phoneVideo} />
                    ) : <div className="flex size-full items-center justify-center text-text-muted">{project.title}</div>}
                  </div>
                </div>
                <div className="hero-project-strip-shade pointer-events-none absolute inset-0" aria-hidden="true" />
                <div className={cn('pointer-events-none absolute inset-x-5 bottom-5 tablet:inset-x-8 tablet:bottom-8', project.testimonial ? 'tablet:grid tablet:grid-cols-2 tablet:items-end tablet:gap-6 desktop:gap-10' : 'tablet:pr-16')}>
                  <div className="min-w-0">
                    <h2 className="hero-project-title text-balance text-text-on-media-strong">{project.title}</h2>
                    {project.subtitle && <p className="mt-1 max-w-2xl text-pretty text-text-on-media-body tablet:mt-2">{project.subtitle}</p>}
                    <HeroProjectPills pills={project.pills} />
                  </div>
                  {project.testimonial ? (
                    <div className="hidden w-full max-w-[480px] justify-self-end tablet:block">
                      <Testimonial quote={project.testimonial.quote} name={project.testimonial.name} variant="hero" />
                    </div>
                  ) : null}
                </div>
                <span aria-hidden="true" className="pointer-events-none absolute right-8 top-8 hidden size-12 items-center justify-center rounded-full bg-white text-text-on-light opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 tablet:flex">
                  <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M5 12h14m-7-7 7 7-7 7" /></svg>
                </span>
              </Link>
            )
          })}
          <IndexCard />
        </div>
      </div>

    </section>
  )
}
