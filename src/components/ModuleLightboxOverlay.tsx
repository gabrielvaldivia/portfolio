'use client'

import {
  AnimatePresence,
  animate,
  motion,
  useIsPresent,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type Transition,
} from 'motion/react'
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  type PointerEvent,
  type RefObject,
} from 'react'
import { createPortal, flushSync } from 'react-dom'
import { framedBlockTypes, mediaBlockComponents } from '@/blocks/MediaBlockComponents'
import { ModuleLikeButton } from '@/components/ModuleLikeButton'
import { PayloadImage } from '@/components/PayloadImage'
import { cn } from '@/lib/cn'
import {
  anchorZoom,
  clampZoom,
  getFillScale,
  glideZoom,
  isZoomed,
  panZoomBy,
  resistScale,
  type ZoomPoint,
  type ZoomSize,
  type ZoomValues,
} from '@/lib/lightboxZoom'
import type {
  LightboxRect,
  ModuleLightboxOverlayProps,
  ModuleLightboxPhotoExif,
  ModuleLightboxSlide,
  MovableModuleSurface,
} from '@/components/ModuleLightbox'

type DragState = {
  pointerId: number
  startX: number
  startY: number
  lastX: number
  lastY: number
  lastTime: number
  velocityX: number
  velocityY: number
  captured: boolean
  intent: 'horizontal' | 'vertical' | null
}

type DragIntent = NonNullable<DragState['intent']>

type TransitionMode = 'zoom' | 'swipe' | 'dismiss'

type PhotoPointerPosition = {
  pointerId: number
  x: number
  y: number
}

type PhotoGestureState =
  | {
    mode: 'pan'
    pointerId: number
    lastX: number
    lastY: number
    lastTime: number
    velocityX: number
    velocityY: number
  }
  | {
    mode: 'pinch'
    pointerIds: [number, number]
    startDistance: number
    startCenter: ZoomPoint
    startZoom: ZoomValues
  }

type PhotoTapCandidate = {
  pointerId: number
  startX: number
  startY: number
  startTime: number
  moved: boolean
}

type PhotoLastTap = {
  slideId: string
  time: number
  x: number
  y: number
}

type PhotoTrackpadGestureState = { startZoom: ZoomValues; point: ZoomPoint }

type PhotoNativeGestureEvent = Event & {
  scale?: number
  clientX?: number
  clientY?: number
}

const ZOOM_TRANSITION: Transition = {
  type: 'spring',
  stiffness: 420,
  damping: 38,
  mass: 0.85,
}

const FADE_TRANSITION: Transition = {
  duration: 0.18,
  ease: [0.2, 0, 0, 1],
}

const INFO_DISMISS_TRANSITION: Transition = {
  duration: 0.18,
  ease: [0.16, 1, 0.3, 1],
}

const INFO_DISMISS_THRESHOLD = 36
const INFO_COUNTER_DRAG_LIMIT = 90
const INFO_COUNTER_DRAG_RESISTANCE = 0.55

const SWIPE_TRANSITION: Transition = {
  duration: 0.28,
  ease: [0.22, 1, 0.36, 1],
}

const ZOOM_DURATION_MS = 560
const SOURCE_REVEAL_PROGRESS = 0.65
const BACKDROP_FADE_DELAY_SECONDS = 0.1
const PHOTO_TAP_MOVE_TOLERANCE = 12
const PHOTO_TAP_MAX_DURATION_MS = 450
const PHOTO_DOUBLE_TAP_DELAY_MS = 320
const PHOTO_DOUBLE_TAP_DISTANCE = 44
const PHOTO_SYNTHETIC_CLICK_SUPPRESS_MS = 520
const PHOTO_TRACKPAD_PINCH_SENSITIVITY = 0.004
const PHOTO_WHEEL_SETTLE_DELAY_MS = 140
// A finger that rests this long before lifting is placing the image, not throwing it.
const PAN_REST_BEFORE_RELEASE_MS = 60

const GLIDE_TRANSITION: Transition = {
  duration: 0.9,
  ease: [0.16, 1, 0.3, 1],
}

const INTERACTIVE_SELECTOR = 'button,a,input,textarea,select,summary,[data-lightbox-interactive]'
const GESTURE_SURFACE_SELECTOR = '[data-lightbox-gesture-surface]'

function isInteractiveTarget(target: EventTarget | null) {
  return target instanceof Element && Boolean(target.closest(INTERACTIVE_SELECTOR))
}

/** The element that owns a gesture: the slide's content, or the space around it. */
function getGestureElement(event: Event) {
  const surface = event.target instanceof Element
    ? event.target.closest<HTMLElement>(GESTURE_SURFACE_SELECTOR)
    : null
  return surface || event.currentTarget as HTMLElement
}

function getViewportSize(): ZoomSize {
  return { width: window.innerWidth, height: window.innerHeight }
}

/** The content's size before zooming, measured so that running animations cancel out. */
function getZoomContentSize(target: HTMLElement | null): ZoomSize | null {
  if (!target) return null
  const targetRect = getElementRect(target)
  const contentRect = getRenderedContentRect(target)
  if (!targetRect || !contentRect || target.offsetWidth <= 0) return null

  const renderedScale = targetRect.width / target.offsetWidth
  return { width: contentRect.width / renderedScale, height: contentRect.height / renderedScale }
}

const INTRINSIC_LIGHTBOX_ASPECT_RATIOS: Record<string, number> = {
  dc1: 718 / 960,
  iphone15: 2005 / 4096,
  iphone13mini: 553 / 1024,
  iphone5: 762 / 1597,
  iphone6: 990 / 1934,
  iphonex: 1405 / 2796,
  kale: 4 / 3,
}

const ZOOM_ENTRY_TIMING: KeyframeAnimationOptions = {
  duration: ZOOM_DURATION_MS,
  easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
  fill: 'both',
}

const ZOOM_EXIT_TRANSITION: Transition = {
  duration: ZOOM_DURATION_MS / 1000,
  ease: [0.22, 1, 0.36, 1],
}

const EXIF_TILE_KEYS = [
  ['Shutter', 'shutter'],
  ['Aperture', 'aperture'],
  ['ISO', 'iso'],
  ['Focal', 'focal'],
] as const

function formatFStop(value: string | undefined) {
  if (!value) return value

  const text = String(value).trim()
  if (/^\d+(?:\.\d+)?$/.test(text)) return `ƒ/${text}`
  return text.replace(/\bf\s*\/\s*/gi, 'ƒ/')
}

function hasPhotoExif(exif: ModuleLightboxPhotoExif | undefined) {
  return Boolean(exif && Object.values(exif).some(Boolean))
}

function getExifTiles(exif: ModuleLightboxPhotoExif) {
  const tiles: Array<{ label: string; value: string }> = []

  for (const [label, key] of EXIF_TILE_KEYS) {
    const value = key === 'aperture' ? formatFStop(exif[key]) : exif[key]
    if (value) tiles.push({ label, value })
  }

  return tiles
}

function rubberBandInfoCounterDragOffset(offset: number) {
  if (offset === 0) return 0

  const direction = Math.sign(offset)
  const distance = Math.abs(offset)
  const resistedDistance = INFO_COUNTER_DRAG_LIMIT * (1 - Math.exp(-(distance * INFO_COUNTER_DRAG_RESISTANCE) / INFO_COUNTER_DRAG_LIMIT))

  return direction * resistedDistance
}

function PhotoInfoTile({ label, value, className }: { label: string; value: string; className?: string }) {
  return (
    <div className={cn('min-w-0 break-words rounded-xl bg-white/[0.07] px-2 pb-3 pt-2.5 font-mono text-[13px] tablet:text-sm leading-tight text-text-on-media-body tablet:px-4', className)}>
      <span className="mb-0.5 block text-[13px] tablet:text-sm leading-tight text-text-on-media-subtle">
        {label}
      </span>
      {value}
    </div>
  )
}

function wrapIndex(index: number, total: number) {
  return ((index % total) + total) % total
}

function getLightboxDisplayAspectRatio(slide: ModuleLightboxSlide, sourceAspectRatio?: number) {
  const blockType = slide.block?.blockType
  const intrinsicAspectRatio = INTRINSIC_LIGHTBOX_ASPECT_RATIOS[blockType]
  if (intrinsicAspectRatio) return intrinsicAspectRatio

  if (blockType === 'video' || blockType === 'fullWidthVideo') {
    const width = Number(slide.block?.video?.width)
    const height = Number(slide.block?.video?.height)
    if (width > 0 && height > 0) return width / height
  }

  return sourceAspectRatio
}

/** Gallery photos get their own full-width layout; every slide can zoom. */
function isPhotoSlide(slide: ModuleLightboxSlide | null | undefined) {
  return Boolean(slide?.zoomablePhoto && slide.block?.blockType === 'image' && slide.block?.image?.url)
}

function getPhotoAspectRatio(slide: ModuleLightboxSlide) {
  const width = Number(slide.block?.image?.width)
  const height = Number(slide.block?.image?.height)
  return width > 0 && height > 0 ? width / height : 16 / 9
}

function getConstrainedPhotoLightboxWidth(aspectRatio: number) {
  return `min(100%, calc(100dvh * ${aspectRatio}))`
}

function getDistance(a: PhotoPointerPosition, b: PhotoPointerPosition) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

function getCenter(a: PhotoPointerPosition, b: PhotoPointerPosition) {
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
  }
}

function getNormalizedWheelDelta(delta: number, deltaMode: number) {
  if (deltaMode === 1) return delta * 16
  if (deltaMode === 2 && typeof window !== 'undefined') return delta * window.innerHeight
  return delta
}

function PhotoInfoPopover({
  info,
  prefersReducedMotion,
  onClose,
}: {
  info: ModuleLightboxSlide['photoInfo']
  prefersReducedMotion: boolean | null
  onClose: () => void
}) {
  const exif = info?.exif
  const primaryTiles = [
    exif?.camera ? { label: 'Camera', value: exif.camera } : null,
    info?.dateLabel ? { label: 'Date', value: info.dateLabel } : null,
  ].filter((tile): tile is { label: string; value: string } => tile !== null)
  const tiles = exif ? getExifTiles(exif) : []
  const dragX = useMotionValue(0)
  const dragY = useMotionValue(0)
  const dragScale = useMotionValue(1)
  const dragOpacity = useMotionValue(1)
  const handleDragRef = useRef<{
    pointerId: number
    pointerStartX: number
    pointerStartY: number
    motionStartX: number
    motionStartY: number
  } | null>(null)
  const dismissTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current)
    }
  }, [])

  const resetHandleDrag = useCallback(() => {
    animate(dragX, 0, ZOOM_TRANSITION)
    animate(dragY, 0, ZOOM_TRANSITION)
    animate(dragScale, 1, ZOOM_TRANSITION)
    animate(dragOpacity, 1, ZOOM_TRANSITION)
  }, [dragOpacity, dragScale, dragX, dragY])

  const dismissHandleDrag = useCallback(() => {
    if (prefersReducedMotion) {
      onClose()
      return
    }

    animate(dragX, 0, INFO_DISMISS_TRANSITION)
    animate(dragY, 0, INFO_DISMISS_TRANSITION)
    animate(dragScale, 0.32, INFO_DISMISS_TRANSITION)
    animate(dragOpacity, 0, { duration: 0.14, ease: [0.2, 0, 0, 1] })
    if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current)
    dismissTimerRef.current = setTimeout(() => {
      dismissTimerRef.current = null
      onClose()
    }, 180)
  }, [dragOpacity, dragScale, dragX, dragY, onClose, prefersReducedMotion])

  const handleHandlePointerDown = useCallback((event: PointerEvent<HTMLDivElement>) => {
    event.preventDefault()
    event.stopPropagation()
    event.currentTarget.setPointerCapture(event.pointerId)
    if (dismissTimerRef.current) {
      clearTimeout(dismissTimerRef.current)
      dismissTimerRef.current = null
    }
    dragScale.set(1)
    dragOpacity.set(1)
    handleDragRef.current = {
      pointerId: event.pointerId,
      pointerStartX: event.clientX,
      pointerStartY: event.clientY,
      motionStartX: dragX.get(),
      motionStartY: dragY.get(),
    }
  }, [dragOpacity, dragScale, dragX, dragY])

  const handleHandlePointerMove = useCallback((event: PointerEvent<HTMLDivElement>) => {
    const state = handleDragRef.current
    if (!state || state.pointerId !== event.pointerId) return

    event.preventDefault()
    event.stopPropagation()
    const offsetX = event.clientX - state.pointerStartX + state.motionStartX
    const offsetY = event.clientY - state.pointerStartY + state.motionStartY
    dragX.set(rubberBandInfoCounterDragOffset(offsetX))
    dragY.set(offsetY > 0 ? offsetY : rubberBandInfoCounterDragOffset(offsetY))
  }, [dragX, dragY])

  const handleHandlePointerEnd = useCallback((event: PointerEvent<HTMLDivElement>) => {
    const state = handleDragRef.current
    if (!state || state.pointerId !== event.pointerId) return

    const offsetY = event.clientY - state.pointerStartY + state.motionStartY
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    handleDragRef.current = null

    if (offsetY > INFO_DISMISS_THRESHOLD) {
      dismissHandleDrag()
      return
    }

    resetHandleDrag()
  }, [dismissHandleDrag, resetHandleDrag])

  return (
    <motion.div
      className="pointer-events-none absolute bottom-[calc(1.125rem+env(safe-area-inset-bottom))] right-5 z-30 w-[calc(100dvw-40px)] max-w-[452px] origin-bottom-right tablet:bottom-[calc(1.5rem+env(safe-area-inset-bottom))] tablet:right-10 tablet:w-[calc(100dvw-80px)]"
      initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.68, y: 14 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.68, y: 14 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.18, ease: [0.2, 0, 0, 1] }}
      style={{ transformOrigin: 'bottom right' }}
    >
      <motion.div
        className="pointer-events-auto cursor-grab touch-none rounded-[24px] bg-[#181818]/[0.96] p-3 text-text-on-media-body shadow-[0_8px_30px_rgba(0,0,0,0.24)] active:cursor-grabbing"
        style={{
          opacity: dragOpacity,
          scale: dragScale,
          transformOrigin: 'bottom right',
          willChange: 'transform, opacity',
          x: dragX,
          y: dragY,
        }}
        onClick={(event) => event.stopPropagation()}
        onPointerDown={handleHandlePointerDown}
        onPointerMove={handleHandlePointerMove}
        onPointerUp={handleHandlePointerEnd}
        onPointerCancel={handleHandlePointerEnd}
      >
        <div
          className="-mx-1 mb-2 flex cursor-grab touch-none justify-center py-1 active:cursor-grabbing"
          aria-label="Dismiss photo information"
          role="button"
          tabIndex={0}
          onPointerDown={handleHandlePointerDown}
          onPointerMove={handleHandlePointerMove}
          onPointerUp={handleHandlePointerEnd}
          onPointerCancel={handleHandlePointerEnd}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              event.stopPropagation()
              onClose()
            }
          }}
        >
          <span className="h-1 w-10 rounded-full bg-white/25" />
        </div>
        <div className="grid grid-cols-4 gap-2">
          {primaryTiles.map((tile) => (
            <PhotoInfoTile key={tile.label} label={tile.label} value={tile.value} className="col-span-2" />
          ))}
          {tiles.map((tile) => (
            <PhotoInfoTile key={tile.label} label={tile.label} value={tile.value} />
          ))}
        </div>
      </motion.div>
    </motion.div>
  )
}

function PhotoLightboxMeta({
  info,
  infoOpen,
  prefersReducedMotion,
  onToggleInfo,
  onCloseInfo,
}: {
  info: ModuleLightboxSlide['photoInfo']
  infoOpen: boolean
  prefersReducedMotion: boolean | null
  onToggleInfo: () => void
  onCloseInfo: () => void
}) {
  const exif = info?.exif
  const hasExif = hasPhotoExif(exif)
  const hasInfo = Boolean(info?.dateLabel || hasExif)
  if (!hasInfo) return null

  return (
    <>
      <div className="pointer-events-none absolute bottom-[calc(1.125rem+env(safe-area-inset-bottom))] right-5 z-20 flex justify-end tablet:bottom-[calc(1.5rem+env(safe-area-inset-bottom))] tablet:right-10">
        <button
          type="button"
          aria-label="Show photo information"
          aria-expanded={infoOpen}
          title="Photo information"
          className={cn(
            'inline-flex h-8 touch-manipulation select-none items-center gap-1.5 rounded-full bg-elevated px-2.5 text-caption font-medium text-text-body shadow-sm outline outline-1 outline-offset-0 outline-gray-400/40 transition-[color,opacity,background-color] duration-150 hover:text-text-strong focus-visible:ring-2 focus-visible:ring-content/30',
            infoOpen ? 'pointer-events-none opacity-0' : 'pointer-events-auto opacity-100',
          )}
          onClick={(event) => {
            event.stopPropagation()
            onToggleInfo()
          }}
        >
          Info
        </button>
      </div>

      <AnimatePresence>
        {infoOpen && (
          <PhotoInfoPopover
            key="photo-info"
            info={info}
            prefersReducedMotion={prefersReducedMotion}
            onClose={onCloseInfo}
          />
        )}
      </AnimatePresence>
    </>
  )
}

function getPaddedSurfaceAspectRatio(contentAspectRatio: number, surface?: MovableModuleSurface) {
  const padding = surface?.sourcePaddingRatios
  if (!padding) return contentAspectRatio

  const contentWidthRatio = 1 - padding.left - padding.right
  const surfaceHeightRatio = contentWidthRatio / contentAspectRatio + padding.top + padding.bottom
  return contentWidthRatio > 0 && surfaceHeightRatio > 0
    ? 1 / surfaceHeightRatio
    : contentAspectRatio
}

function getLightboxScaleForSourceRect(sourceRect: LightboxRect) {
  if (typeof window === 'undefined') return 1

  const maxWidth = window.innerWidth
  const maxHeight = window.innerHeight
  return Math.min(maxWidth / sourceRect.width, maxHeight / sourceRect.height)
}

function rubberBandDismissOffset(offset: number) {
  if (offset <= 0) return 0
  if (offset <= 260) return offset

  return 260 + (offset - 260) * 0.35
}

function getElementRect(element: HTMLElement | null): LightboxRect | undefined {
  const rect = element?.getBoundingClientRect()
  if (!rect || rect.width <= 0 || rect.height <= 0) return undefined

  return {
    top: rect.top,
    left: rect.left,
    width: rect.width,
    height: rect.height,
  }
}

function getFlipTransform(
  sourceRect: LightboxRect,
  targetRect: LightboxRect,
  contentRect: LightboxRect = targetRect,
  preserveAspectRatio = false,
) {
  const scaleX = sourceRect.width / contentRect.width
  const scaleY = sourceRect.height / contentRect.height

  if (preserveAspectRatio) {
    const scale = Math.min(scaleX, scaleY)
    const scaledContentWidth = contentRect.width * scale
    const scaledContentHeight = contentRect.height * scale
    const destinationLeft = sourceRect.left + (sourceRect.width - scaledContentWidth) / 2
    const destinationTop = sourceRect.top + (sourceRect.height - scaledContentHeight) / 2

    return {
      x: destinationLeft - targetRect.left - (contentRect.left - targetRect.left) * scale,
      y: destinationTop - targetRect.top - (contentRect.top - targetRect.top) * scale,
      scaleX: scale,
      scaleY: scale,
    }
  }

  return {
    x: sourceRect.left - targetRect.left - (contentRect.left - targetRect.left) * scaleX,
    y: sourceRect.top - targetRect.top - (contentRect.top - targetRect.top) * scaleY,
    scaleX,
    scaleY,
  }
}

function getFlipCssTransform(
  sourceRect: LightboxRect,
  targetRect: LightboxRect,
  contentRect?: LightboxRect,
  preserveAspectRatio = false,
) {
  const transform = getFlipTransform(sourceRect, targetRect, contentRect, preserveAspectRatio)

  return `translate3d(${transform.x}px, ${transform.y}px, 0) scale(${transform.scaleX}, ${transform.scaleY})`
}

function getRenderedContentRect(root: HTMLElement | null) {
  if (!root) return undefined

  for (const child of root.children) {
    if (!(child instanceof HTMLElement)) continue
    const rect = getElementRect(child)
    if (rect) return rect
  }

  return undefined
}

function MovableModuleSurfaceMount({ surface }: { surface: MovableModuleSurface }) {
  const hostRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const host = hostRef.current
    if (!host) return

    const slotHeight = surface.slot.getBoundingClientRect().height
    const previousSlotHeight = surface.slot.style.height
    const previousPadding = {
      top: surface.element.style.paddingTop,
      right: surface.element.style.paddingRight,
      bottom: surface.element.style.paddingBottom,
      left: surface.element.style.paddingLeft,
    }
    const responsiveImages = Array.from(surface.element.querySelectorAll<HTMLImageElement>('img[sizes]'))
    const previousImageSizes = responsiveImages.map((image) => image.sizes)
    if (slotHeight > 0) surface.slot.style.height = `${slotHeight}px`

    if (surface.sourcePaddingRatios) {
      surface.element.style.paddingTop = `${surface.sourcePaddingRatios.top * 100}%`
      surface.element.style.paddingRight = `${surface.sourcePaddingRatios.right * 100}%`
      surface.element.style.paddingBottom = `${surface.sourcePaddingRatios.bottom * 100}%`
      surface.element.style.paddingLeft = `${surface.sourcePaddingRatios.left * 100}%`
    }

    surface.element.dataset.lightboxSurfaceState = 'overlay'
    surface.element.style.setProperty('--lightbox-phone-surface-bg-alpha', '0')
    responsiveImages.forEach((image) => {
      image.sizes = '100vw'
    })
    host.appendChild(surface.element)

    return () => {
      responsiveImages.forEach((image, index) => {
        image.sizes = previousImageSizes[index]
      })
      surface.element.dataset.lightboxSurfaceState = 'source'
      surface.element.style.removeProperty('--lightbox-phone-surface-bg-alpha')
      surface.element.style.paddingTop = previousPadding.top
      surface.element.style.paddingRight = previousPadding.right
      surface.element.style.paddingBottom = previousPadding.bottom
      surface.element.style.paddingLeft = previousPadding.left
      surface.slot.appendChild(surface.element)
      surface.slot.style.height = previousSlotHeight
    }
  }, [surface])

  return <div ref={hostRef} className="flex h-full w-full items-center justify-center" />
}

function ModuleSlide({
  slide,
  active,
  sourceRect,
  sourceAspectRatio,
  movableSurface,
}: {
  slide: ModuleLightboxSlide
  active: boolean
  sourceRect?: LightboxRect
  sourceAspectRatio?: number
  movableSurface?: MovableModuleSurface
}) {
  const Component = mediaBlockComponents[slide.block?.blockType]

  if (!Component) return null

  const blockType = slide.block?.blockType
  const isFramed = framedBlockTypes.includes(blockType)
  const intrinsicFrameAspectRatio = INTRINSIC_LIGHTBOX_ASPECT_RATIOS[blockType]
  const contentAspectRatio = getLightboxDisplayAspectRatio(slide, sourceAspectRatio)
  const displayAspectRatio = intrinsicFrameAspectRatio
    ? getPaddedSurfaceAspectRatio(intrinsicFrameAspectRatio, movableSurface)
    : contentAspectRatio
  const component = movableSurface ? (
    <MovableModuleSurfaceMount surface={movableSurface} />
  ) : (
    <Component
      {...slide.block}
      _active={active}
      _containedInLightbox={isFramed}
      _lightboxAspectRatio={sourceAspectRatio}
      _likeTargetId={null}
      _mode="lightbox"
      _sourceContentWidth={sourceRect?.width
        ? sourceRect.width - 2 * (typeof window !== 'undefined' && window.innerWidth >= 1280 ? 40 : typeof window !== 'undefined' && window.innerWidth >= 810 ? 32 : 20)
        : undefined}
    />
  )

  if (movableSurface) {
    const surfaceStyle = sourceRect
      ? {
        height: `${sourceRect.height}px`,
        transform: `scale(${getLightboxScaleForSourceRect(sourceRect)})`,
        transformOrigin: 'center',
        width: `${sourceRect.width}px`,
      }
      : displayAspectRatio
      ? {
        aspectRatio: displayAspectRatio,
        width: `min(100dvw, calc(100dvh * ${displayAspectRatio}))`,
      }
      : { width: '100dvw', height: '100dvh' }

    return (
      <div
        className="mx-auto flex"
        style={surfaceStyle}
      >
        {component}
      </div>
    )
  }

  if (intrinsicFrameAspectRatio && !sourceAspectRatio) {
    return (
      <div
        className="mx-auto flex items-center justify-center"
        style={{
          aspectRatio: intrinsicFrameAspectRatio,
          width: `min(100dvw, calc(100dvh * ${intrinsicFrameAspectRatio}))`,
        }}
      >
        {component}
      </div>
    )
  }

  if (isFramed && sourceAspectRatio) {
    const sourceWidth = sourceRect?.width
    const scaledPaddingStyle = sourceWidth
      ? {
        '--frame-pad-mobile': `${(20 / sourceWidth) * 100}%`,
        '--frame-pad-tablet': `${(32 / sourceWidth) * 100}%`,
        '--frame-pad-desktop': `${(40 / sourceWidth) * 100}%`,
        '--frame-pad-y-mobile': `${((slide.block?.blockType === 'dc1' ? 24 : 20) / sourceWidth) * 100}%`,
        '--frame-pad-y-tablet': `${((slide.block?.blockType === 'dc1' ? 40 : 32) / sourceWidth) * 100}%`,
        '--frame-pad-y-desktop': `${((slide.block?.blockType === 'dc1' ? 48 : 40) / sourceWidth) * 100}%`,
      } as CSSProperties
      : undefined

    return (
      <div
        className={cn(
          slide.block?.blockType === 'dc1' ? 'bg-background-alt' : 'tablet:bg-background-alt',
          scaledPaddingStyle
            ? 'px-[var(--frame-pad-mobile)] py-[var(--frame-pad-y-mobile)] tablet:px-[var(--frame-pad-tablet)] tablet:py-[var(--frame-pad-y-tablet)] desktop:px-[var(--frame-pad-desktop)] desktop:py-[var(--frame-pad-y-desktop)]'
            : 'p-5 tablet:p-8 desktop:p-10',
          !scaledPaddingStyle && slide.block?.blockType === 'dc1' ? 'py-6 tablet:py-10 desktop:py-12' : '',
        )}
        style={{
          ...scaledPaddingStyle,
          aspectRatio: sourceAspectRatio,
          width: `min(100dvw, calc(100dvh * ${sourceAspectRatio}))`,
        }}
      >
        <div className="flex h-full w-full items-center justify-center" style={{ containerType: 'size' }}>
          {component}
        </div>
      </div>
    )
  }

  return component
}

function PhotoModuleSlide({ slide }: { slide: ModuleLightboxSlide }) {
  const image = slide.block.image
  const aspectRatio = getPhotoAspectRatio(slide)

  return (
    <div data-module-image-root className="mx-auto w-full" style={{ width: getConstrainedPhotoLightboxWidth(aspectRatio) }}>
      <div data-module-image-frame className="relative w-full overflow-hidden">
        <div data-module-image-content className="relative w-full" style={{ aspectRatio }}>
          <div className="absolute inset-0 overflow-hidden">
            <PayloadImage
              media={image}
              alt={image.alt || ''}
              fill
              className={slide.block.fit === 'cover' ? 'object-cover' : 'object-contain'}
              sizes="100vw"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

function ZoomTarget({
  targetRef,
  active,
  zoomed,
  x,
  y,
  scale,
  children,
}: {
  targetRef: RefObject<HTMLDivElement | null>
  active: boolean
  zoomed: boolean
  x: ReturnType<typeof useMotionValue<number>>
  y: ReturnType<typeof useMotionValue<number>>
  scale: ReturnType<typeof useMotionValue<number>>
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)

  // Two slides are mounted during a swipe, so only the arriving one is the target.
  useLayoutEffect(() => {
    if (active) targetRef.current = ref.current
  }, [active, targetRef])

  // Ask for the largest version of each image once it is magnified.
  const needsDetail = active && zoomed
  const detailRequestedRef = useRef<Array<[HTMLImageElement | HTMLSourceElement, string]>>([])
  useEffect(() => {
    if (!needsDetail || detailRequestedRef.current.length > 0) return
    ref.current?.querySelectorAll<HTMLImageElement | HTMLSourceElement>('img[sizes],source[sizes]').forEach((element) => {
      detailRequestedRef.current.push([element, element.sizes])
      element.sizes = '600vw'
    })
  }, [needsDetail])
  useEffect(() => () => {
    detailRequestedRef.current.forEach(([element, sizes]) => { element.sizes = sizes })
    detailRequestedRef.current = []
  }, [])

  return (
    <motion.div
      ref={ref}
      data-lightbox-zoom-target
      data-lightbox-zoomed={needsDetail ? '' : undefined}
      className="w-full"
      style={{ x, y, scale, transformOrigin: 'center center' }}
    >
      {children}
    </motion.div>
  )
}

function ModuleLightboxSlideView({
  slide,
  direction,
  transitionMode,
  closing,
  prefersReducedMotion,
  entrySourceRect,
  exitSourceRect,
  sourceAspectRatio,
  movableSurface,
  activeSlideIsFramed,
  activeSlideUsesMeasuredAspect,
  activeSlideTransition,
  photoZoomed,
  photoZoomTargetRef,
  photoZoomX,
  photoZoomY,
  photoZoomScale,
  onSourceReady,
  onSourceReveal,
  ownsDrag,
  swipeOffset,
  dragX,
  dragY,
  dragScale,
}: {
  slide: ModuleLightboxSlide
  direction: number
  transitionMode: TransitionMode
  closing: boolean
  prefersReducedMotion: boolean | null
  entrySourceRect?: LightboxRect
  exitSourceRect?: LightboxRect
  sourceAspectRatio?: number
  movableSurface?: MovableModuleSurface
  activeSlideIsFramed: boolean
  activeSlideUsesMeasuredAspect: boolean
  activeSlideTransition: Transition
  photoZoomed: boolean
  photoZoomTargetRef: RefObject<HTMLDivElement | null>
  photoZoomX: ReturnType<typeof useMotionValue<number>>
  photoZoomY: ReturnType<typeof useMotionValue<number>>
  photoZoomScale: ReturnType<typeof useMotionValue<number>>
  onSourceReady: (id: string) => void
  onSourceReveal: (id: string) => void
  ownsDrag: boolean
  swipeOffset: number
  dragX: ReturnType<typeof useMotionValue<number>>
  dragY: ReturnType<typeof useMotionValue<number>>
  dragScale: ReturnType<typeof useTransform<number, number>>
}) {
  const slotRef = useRef<HTMLDivElement>(null)
  const targetRef = useRef<HTMLDivElement>(null)
  const zoomRef = useRef<HTMLDivElement>(null)
  const entryAnimationRef = useRef<Animation | null>(null)
  const exitAnimationRef = useRef<Animation | null>(null)
  const isPresent = useIsPresent()
  const [ready, setReady] = useState(transitionMode !== 'zoom' || prefersReducedMotion || !entrySourceRect)
  const activeDragStyle = ownsDrag
    ? { x: dragX, y: dragY, scale: dragScale }
    : {}

  useLayoutEffect(() => {
    const element = zoomRef.current
    const targetElement = targetRef.current
    const slotElement = slotRef.current

    entryAnimationRef.current?.cancel()
    entryAnimationRef.current = null

    if (!element || !targetElement || !slotElement) {
      setReady(true)
      return
    }

    element.style.opacity = '1'
    element.style.transformOrigin = 'top left'

    if (transitionMode !== 'zoom' || prefersReducedMotion || !entrySourceRect) {
      element.style.transform = ''
      if (transitionMode === 'zoom') flushSync(() => onSourceReady(slide.id))
      element.style.visibility = 'visible'
      setReady(true)
      return
    }

    let animation: Animation | null = null
    let frameId = 0
    let cancelled = false

    const startAnimation = () => {
      if (cancelled) return

      const nextTargetRect = getElementRect(targetElement)
      if (!nextTargetRect) {
        setReady(true)
        return
      }

      const nextTransformRect = getElementRect(element) || nextTargetRect
      const nextContentRect = getRenderedContentRect(photoZoomTargetRef.current) || nextTargetRect
      const initialTransform = getFlipCssTransform(
        entrySourceRect,
        nextTransformRect,
        nextContentRect,
        activeSlideIsFramed,
      )
      const finalTransform = 'translate3d(0px, 0px, 0px) scale(1, 1)'

      element.style.transform = initialTransform
      flushSync(() => onSourceReady(slide.id))
      element.style.visibility = 'visible'
      setReady(true)

      if (typeof element.animate !== 'function') {
        element.style.transform = finalTransform
        return
      }

      animation = element.animate([
        { transform: initialTransform, opacity: 1 },
        { transform: finalTransform, opacity: 1 },
      ], ZOOM_ENTRY_TIMING)

      entryAnimationRef.current = animation

      animation.onfinish = () => {
        if (entryAnimationRef.current !== animation) return
        entryAnimationRef.current = null
        element.style.transform = ''
      }

      animation.oncancel = () => {
        if (entryAnimationRef.current === animation) {
          entryAnimationRef.current = null
        }
      }
    }

    frameId = requestAnimationFrame(() => {
      frameId = requestAnimationFrame(startAnimation)
    })

    return () => {
      cancelled = true
      cancelAnimationFrame(frameId)
      if (entryAnimationRef.current === animation) {
        entryAnimationRef.current = null
      }
      animation?.cancel()
    }
  }, [activeSlideIsFramed, entrySourceRect, onSourceReady, photoZoomTargetRef, prefersReducedMotion, slide.id, transitionMode])

  useLayoutEffect(() => {
    const zoomElement = zoomRef.current

    exitAnimationRef.current?.cancel()
    exitAnimationRef.current = null

    if (
      !closing
      || transitionMode !== 'zoom'
      || prefersReducedMotion
      || !exitSourceRect
      || !zoomElement
      || typeof zoomElement.animate !== 'function'
    ) return

    const slotElement = slotRef.current
    const targetElement = targetRef.current
    const nextSlotRect = getElementRect(slotElement)
    const nextTargetRect = getElementRect(targetElement)
    const nextZoomRect = getElementRect(zoomElement)
    // Zoom eases back to 1 alongside this animation, so measure without it.
    const zoomTarget = photoZoomTargetRef.current
    const zoomTransform = zoomTarget?.style.transform ?? ''
    if (zoomTarget) zoomTarget.style.transform = 'none'
    const nextContentRect = getRenderedContentRect(zoomTarget)
    if (zoomTarget) zoomTarget.style.transform = zoomTransform
    if (!slotElement || !targetElement || !nextSlotRect || !nextTargetRect || !nextZoomRect || !nextContentRect) return

    // The drag transform is resetting while the return animation runs. Measure
    // the content once, then remove that temporary scale from the FLIP geometry
    // so both compositor animations converge on the same source rectangle.
    const renderedTargetScale = targetElement.offsetWidth > 0
      ? nextTargetRect.width / targetElement.offsetWidth
      : 1
    const baseTargetLeft = nextSlotRect.left + targetElement.offsetLeft
    const baseTargetTop = nextSlotRect.top + targetElement.offsetTop
    const toUntransformedRect = (rect: LightboxRect): LightboxRect => ({
      left: baseTargetLeft + (rect.left - nextTargetRect.left) / renderedTargetScale,
      top: baseTargetTop + (rect.top - nextTargetRect.top) / renderedTargetScale,
      width: rect.width / renderedTargetScale,
      height: rect.height / renderedTargetScale,
    })
    const baseZoomRect = toUntransformedRect(nextZoomRect)
    const baseContentRect = toUntransformedRect(nextContentRect)

    const finalTransform = getFlipCssTransform(
      exitSourceRect,
      baseZoomRect,
      baseContentRect,
      activeSlideIsFramed,
    )
    const animation = zoomElement.animate([
      { transform: 'translate3d(0px, 0px, 0px) scale(1, 1)', opacity: 1 },
      { transform: finalTransform, opacity: 1 },
    ], ZOOM_ENTRY_TIMING)
    const revealTimer = window.setTimeout(
      () => onSourceReveal(slide.id),
      ZOOM_DURATION_MS * SOURCE_REVEAL_PROGRESS,
    )

    exitAnimationRef.current = animation
    animation.onfinish = () => {
      if (exitAnimationRef.current === animation) exitAnimationRef.current = null
    }
    animation.oncancel = () => {
      if (exitAnimationRef.current === animation) exitAnimationRef.current = null
    }

    return () => {
      window.clearTimeout(revealTimer)
      if (exitAnimationRef.current === animation) exitAnimationRef.current = null
      animation.cancel()
    }
  }, [activeSlideIsFramed, closing, exitSourceRect, onSourceReveal, photoZoomTargetRef, prefersReducedMotion, slide.id, transitionMode])

  const slotExitTransform = transitionMode === 'dismiss' && !prefersReducedMotion
      ? { y: 220, scale: 0.86, opacity: 0 }
      : { opacity: 1 }

  const swipeEntryX = direction > 0
    ? `calc(100vw + ${swipeOffset}px)`
    : `calc(-100vw + ${swipeOffset}px)`
  const slideExitTransform = transitionMode === 'swipe' && !prefersReducedMotion
    ? { x: direction > 0 ? '-100vw' : '100vw', opacity: 1 }
    : slotExitTransform

  return (
    <motion.div
      ref={slotRef}
      key={slide.id}
      data-lightbox-slide={slide.id}
      data-lightbox-present={isPresent ? 'true' : 'false'}
      className="pointer-events-none absolute inset-0 flex items-center justify-center"
      initial={
        transitionMode === 'swipe' && !prefersReducedMotion
          ? { x: swipeEntryX, opacity: 1 }
          : false
      }
      animate={
        transitionMode === 'swipe'
          ? { x: 0, opacity: 1 }
          : undefined
      }
      exit={slideExitTransform}
      transition={activeSlideTransition}
      style={{
        zIndex: isPresent ? 1 : 0,
        transformOrigin: 'top left',
        willChange: 'transform',
      }}
    >
      <motion.div
        ref={targetRef}
        className={cn(
          isPresent ? 'pointer-events-auto' : 'pointer-events-none',
          movableSurface
            ? 'w-full'
            : activeSlideIsFramed
            ? 'w-fit max-w-dvw'
            : activeSlideUsesMeasuredAspect
              ? 'w-dvw'
              : 'w-full',
        )}
        style={{
          ...activeDragStyle,
          transformOrigin: 'top left',
          willChange: 'transform',
        }}
      >
        <div
          ref={zoomRef}
          style={{
            transformOrigin: 'top left',
            visibility: ready ? 'visible' : 'hidden',
            willChange: 'transform',
          }}
        >
          <div
            data-lightbox-gesture-surface
            className={cn(
              'cursor-grab touch-none active:cursor-grabbing',
              photoZoomed ? 'cursor-move active:cursor-move' : '',
            )}
            style={{
              userSelect: 'none',
              WebkitUserSelect: 'none',
            }}
            onDragStartCapture={(event) => event.preventDefault()}
            onClick={(event) => event.stopPropagation()}
          >
            <ZoomTarget
              targetRef={photoZoomTargetRef}
              active={isPresent}
              zoomed={photoZoomed}
              x={photoZoomX}
              y={photoZoomY}
              scale={photoZoomScale}
            >
              {isPhotoSlide(slide) ? (
                <PhotoModuleSlide slide={slide} />
              ) : (
                <ModuleSlide
                  slide={slide}
                  active
                  sourceRect={entrySourceRect || exitSourceRect}
                  sourceAspectRatio={sourceAspectRatio}
                  movableSurface={movableSurface}
                />
              )}
            </ZoomTarget>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

export function ModuleLightboxOverlay({
  slides,
  initialIndex,
  initialSourceRect,
  getSourceRect,
  getSourceAspectRatio,
  getMovableSurface,
  onSourceReady,
  onClosing,
  onSourceReveal,
  onReturnCancelled,
  onClosed,
}: ModuleLightboxOverlayProps) {
  const [index, setIndex] = useState(initialIndex)
  const [direction, setDirection] = useState(0)
  const [transitionMode, setTransitionMode] = useState<TransitionMode>('zoom')
  const [mounted, setMounted] = useState(false)
  const [isClosing, setIsClosing] = useState(false)
  const [closingSlide, setClosingSlide] = useState<ModuleLightboxSlide | null>(null)
  const prefersReducedMotion = useReducedMotion()
  const dragX = useMotionValue(0)
  const dragY = useMotionValue(0)
  const photoZoomX = useMotionValue(0)
  const photoZoomY = useMotionValue(0)
  const photoZoomScale = useMotionValue(1)
  const dragState = useRef<DragState | null>(null)
  const removeMouseDragListenersRef = useRef<(() => void) | null>(null)
  const lightboxRootRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const photoZoomTargetRef = useRef<HTMLDivElement | null>(null)
  const photoPointersRef = useRef(new Map<number, PhotoPointerPosition>())
  const photoGestureRef = useRef<PhotoGestureState | null>(null)
  const photoTrackpadGestureRef = useRef<PhotoTrackpadGestureState | null>(null)
  const photoTapCandidateRef = useRef<PhotoTapCandidate | null>(null)
  const photoLastTapRef = useRef<PhotoLastTap | null>(null)
  const photoDoubleTapTimeRef = useRef(-Infinity)
  const suppressLightboxClickUntilRef = useRef(0)
  const sourceHiddenForDragRef = useRef(false)
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const photoWheelSettleTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [entrySourceRect, setEntrySourceRect] = useState<LightboxRect | undefined>(initialSourceRect)
  const [exitSourceRect, setExitSourceRect] = useState<LightboxRect | undefined>()
  const [dragOwnerId, setDragOwnerId] = useState<string | null>(null)
  const [swipeOffset, setSwipeOffset] = useState(0)
  const [infoPopoverOpen, setInfoPopoverOpen] = useState(false)
  const [photoZoomed, setPhotoZoomed] = useState(false)
  const dragScale = useTransform(dragY, [0, 240], [1, 0.88])
  const backdropOpacity = useTransform(dragY, [0, 260], [1, 0.36])
  const open = index >= 0
  const activeSlide = open ? slides[index] : null
  const renderedSlide = activeSlide || closingSlide
  const activeSlideIsPhoto = isPhotoSlide(activeSlide)
  const lightboxMounted = open || isClosing
  const renderedSlideIsFramed = renderedSlide
    ? framedBlockTypes.includes(renderedSlide.block?.blockType)
    : false
  const renderedSlideUsesMeasuredAspect = Boolean(renderedSlide?.preserveAspectDuringZoom)
  const renderedSlideSourceAspectRatio = renderedSlide
    ? getSourceAspectRatio(renderedSlide.id)
    : undefined
  const renderedMovableSurface = renderedSlide?.movableSurface
    ? getMovableSurface(renderedSlide.id)
    : undefined
  const activeSlideTransition = prefersReducedMotion
    ? FADE_TRANSITION
    : transitionMode === 'swipe'
      ? SWIPE_TRANSITION
      : ZOOM_TRANSITION

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    return () => {
      if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current)
      if (photoWheelSettleTimeoutRef.current) clearTimeout(photoWheelSettleTimeoutRef.current)
    }
  }, [])

  useEffect(() => {
    setInfoPopoverOpen(false)
  }, [activeSlide?.id])

  useEffect(() => {
    // While closing, the zoom eases out with the return animation instead.
    if (!activeSlide?.id) return

    photoPointersRef.current.clear()
    photoGestureRef.current = null
    photoTrackpadGestureRef.current = null
    photoTapCandidateRef.current = null
    photoLastTapRef.current = null
    if (photoWheelSettleTimeoutRef.current) {
      clearTimeout(photoWheelSettleTimeoutRef.current)
      photoWheelSettleTimeoutRef.current = null
    }
    photoZoomX.jump(0)
    photoZoomY.jump(0)
    photoZoomScale.jump(1)
    setPhotoZoomed(false)
  }, [activeSlide?.id, photoZoomScale, photoZoomX, photoZoomY])

  const setActivePhoneSurfaceBackgroundProgress = useCallback((progress: number) => {
    if (!activeSlide?.movableSurface) return

    const surface = getMovableSurface(activeSlide.id)
    const element = surface?.element
    if (!element?.querySelector('[id^="iphone"]')) return

    const visibleAlpha = Number.parseFloat(
      getComputedStyle(element).getPropertyValue('--lightbox-phone-surface-bg-alpha-visible'),
    ) || 0
    const alpha = Math.min(1, Math.max(0, progress)) * visibleAlpha
    element.style.setProperty('--lightbox-phone-surface-bg-alpha', alpha.toFixed(4))
  }, [activeSlide, getMovableSurface])

  const getCurrentPhotoZoom = useCallback((): ZoomValues => ({
    x: photoZoomX.get(),
    y: photoZoomY.get(),
    scale: photoZoomScale.get(),
  }), [photoZoomScale, photoZoomX, photoZoomY])

  const suppressSyntheticPhotoClick = useCallback(() => {
    suppressLightboxClickUntilRef.current = performance.now() + PHOTO_SYNTHETIC_CLICK_SUPPRESS_MS
  }, [])

  const getZoomBounds = useCallback(() => {
    const viewport = getViewportSize()
    return { content: getZoomContentSize(photoZoomTargetRef.current) || viewport, viewport }
  }, [])

  // Follows the fingers exactly, taking over from any animation still running.
  const setZoomValues = useCallback((values: ZoomValues) => {
    photoZoomX.stop()
    photoZoomY.stop()
    photoZoomScale.stop()
    photoZoomX.set(values.x)
    photoZoomY.set(values.y)
    photoZoomScale.set(values.scale)
    setPhotoZoomed(isZoomed(values.scale))
  }, [photoZoomScale, photoZoomX, photoZoomY])

  const applyPhotoZoomValues = useCallback((
    values: ZoomValues,
    { transition }: { transition?: Transition } = {},
  ) => {
    const { content, viewport } = getZoomBounds()
    const nextValues = clampZoom(values, content, viewport)
    if (!transition || prefersReducedMotion) {
      setZoomValues(nextValues)
      return
    }

    animate(photoZoomX, nextValues.x, transition)
    animate(photoZoomY, nextValues.y, transition)
    animate(photoZoomScale, nextValues.scale, transition)
    setPhotoZoomed(isZoomed(nextValues.scale))
  }, [getZoomBounds, photoZoomScale, photoZoomX, photoZoomY, prefersReducedMotion, setZoomValues])

  const resetPhotoZoom = useCallback((transition?: Transition) => {
    applyPhotoZoomValues({ x: 0, y: 0, scale: 1 }, { transition })
  }, [applyPhotoZoomValues])

  const cancelLightboxDragForPhotoGesture = useCallback(() => {
    if (sourceHiddenForDragRef.current) {
      sourceHiddenForDragRef.current = false
      if (activeSlide) onReturnCancelled(activeSlide.id)
    }

    dragState.current = null
    setActivePhoneSurfaceBackgroundProgress(0)
    dragX.set(0)
    dragY.set(0)
  }, [activeSlide, dragX, dragY, onReturnCancelled, setActivePhoneSurfaceBackgroundProgress])

  const getPhotoCoverScale = useCallback(() => {
    const { content, viewport } = getZoomBounds()
    const coverScale = getFillScale(content, viewport)
    // Content that nearly fills the screen already needs a closer look than that.
    return coverScale > 1.25 ? coverScale : 2
  }, [getZoomBounds])

  const togglePhotoZoomAtPoint = useCallback((point: { x: number; y: number }) => {
    suppressSyntheticPhotoClick()
    const currentZoom = getCurrentPhotoZoom()

    if (isZoomed(currentZoom.scale)) {
      resetPhotoZoom(ZOOM_TRANSITION)
      return
    }

    applyPhotoZoomValues(
      anchorZoom(currentZoom, getPhotoCoverScale(), point, point, getViewportSize()),
      { transition: ZOOM_TRANSITION },
    )
  }, [
    applyPhotoZoomValues,
    getCurrentPhotoZoom,
    getPhotoCoverScale,
    resetPhotoZoom,
    suppressSyntheticPhotoClick,
  ])

  const settlePhotoZoom = useCallback(() => {
    applyPhotoZoomValues(getCurrentPhotoZoom(), { transition: ZOOM_TRANSITION })
  }, [applyPhotoZoomValues, getCurrentPhotoZoom])

  const schedulePhotoWheelSettle = useCallback(() => {
    if (photoWheelSettleTimeoutRef.current) {
      clearTimeout(photoWheelSettleTimeoutRef.current)
    }

    photoWheelSettleTimeoutRef.current = setTimeout(() => {
      photoWheelSettleTimeoutRef.current = null
      settlePhotoZoom()
    }, PHOTO_WHEEL_SETTLE_DELAY_MS)
  }, [settlePhotoZoom])

  const getPhotoGestureEventPoint = useCallback((event: PhotoNativeGestureEvent) => {
    if (typeof window === 'undefined') return { x: 0, y: 0 }

    return {
      x: typeof event.clientX === 'number' && event.clientX > 0 ? event.clientX : window.innerWidth / 2,
      y: typeof event.clientY === 'number' && event.clientY > 0 ? event.clientY : window.innerHeight / 2,
    }
  }, [])

  const resetDrag = useCallback(() => {
    if (sourceHiddenForDragRef.current) {
      sourceHiddenForDragRef.current = false
      if (activeSlide) onReturnCancelled(activeSlide.id)
    }
    setActivePhoneSurfaceBackgroundProgress(0)
    animate(dragX, 0, ZOOM_TRANSITION)
    animate(dragY, 0, ZOOM_TRANSITION)
  }, [activeSlide, dragX, dragY, onReturnCancelled, setActivePhoneSurfaceBackgroundProgress])

  const close = useCallback((mode: TransitionMode = 'zoom') => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current)
    dragState.current = null
    photoPointersRef.current.clear()
    photoGestureRef.current = null
    photoTrackpadGestureRef.current = null
    if (photoWheelSettleTimeoutRef.current) {
      clearTimeout(photoWheelSettleTimeoutRef.current)
      photoWheelSettleTimeoutRef.current = null
    }
    resetPhotoZoom(ZOOM_EXIT_TRANSITION)
    setInfoPopoverOpen(false)

    const nextSourceRect = mode === 'zoom' && activeSlide
      ? getSourceRect(activeSlide.id)
      : undefined
    flushSync(() => {
      if (mode === 'zoom' && activeSlide && nextSourceRect) {
        onClosing(activeSlide.id)
      }
      if (mode === 'zoom') setActivePhoneSurfaceBackgroundProgress(1)
      setExitSourceRect(nextSourceRect)
      setTransitionMode(mode)
      setClosingSlide(activeSlide)
      setIsClosing(true)
    })
    sourceHiddenForDragRef.current = false

    setIndex(-1)
    animate(dragX, 0, ZOOM_EXIT_TRANSITION)
    animate(dragY, 0, ZOOM_EXIT_TRANSITION)

    closeTimeoutRef.current = setTimeout(() => {
      setIsClosing(false)
      setClosingSlide(null)
      dragX.set(0)
      dragY.set(0)
      closeTimeoutRef.current = null
      setEntrySourceRect(undefined)
      setExitSourceRect(undefined)
      setActivePhoneSurfaceBackgroundProgress(0)
      onClosed()
    }, prefersReducedMotion ? 220 : 560)
  }, [activeSlide, dragX, dragY, getSourceRect, onClosed, onClosing, prefersReducedMotion, resetPhotoZoom, setActivePhoneSurfaceBackgroundProgress])

  const navigate = useCallback((increment: number) => {
    setInfoPopoverOpen(false)
    photoPointersRef.current.clear()
    photoGestureRef.current = null
    photoTrackpadGestureRef.current = null
    if (photoWheelSettleTimeoutRef.current) {
      clearTimeout(photoWheelSettleTimeoutRef.current)
      photoWheelSettleTimeoutRef.current = null
    }
    resetPhotoZoom()

    if (slides.length <= 1 || index < 0) {
      resetDrag()
      return
    }

    const nextSwipeOffset = dragOwnerId === activeSlide?.id ? dragX.get() : 0
    if (sourceHiddenForDragRef.current) {
      sourceHiddenForDragRef.current = false
    }
    const nextIndex = wrapIndex(index + increment, slides.length)
    const nextSlide = slides[nextIndex]
    setEntrySourceRect(undefined)
    setExitSourceRect(undefined)

    flushSync(() => {
      onClosing(nextSlide.id)
      setDirection(increment)
      setSwipeOffset(nextSwipeOffset)
      setTransitionMode('swipe')
    })

    setIndex(nextIndex)
    animate(dragX, 0, SWIPE_TRANSITION)
    animate(dragY, 0, SWIPE_TRANSITION)
  }, [activeSlide?.id, dragOwnerId, dragX, dragY, index, onClosing, resetDrag, resetPhotoZoom, slides])

  const completeDrag = useCallback((
    intent: DragIntent | null,
    offsetX: number,
    offsetY: number,
    velocityX: number,
  ) => {
    const absX = Math.abs(offsetX)

    if (intent === 'vertical') {
      if (offsetY > 120) {
        close('zoom')
        return
      }

      resetDrag()
      return
    }

    if (intent === 'horizontal' && slides.length > 1 && (absX > 90 || Math.abs(velocityX) > 620)) {
      navigate(offsetX < 0 ? 1 : -1)
      return
    }

    resetDrag()
  }, [close, navigate, resetDrag, slides.length])

  const handlePointerDown = useCallback((event: globalThis.PointerEvent) => {
    setDragOwnerId(activeSlide?.id ?? null)
    getGestureElement(event).setPointerCapture(event.pointerId)
    dragState.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
      lastTime: performance.now(),
      velocityX: 0,
      velocityY: 0,
      captured: true,
      intent: null,
    }
  }, [activeSlide?.id])

  const handlePointerMove = useCallback((event: globalThis.PointerEvent) => {
    const state = dragState.current
    if (!state || state.pointerId !== event.pointerId) return

    const now = performance.now()
    const offsetX = event.clientX - state.startX
    const rawOffsetY = event.clientY - state.startY
    const offsetY = Math.max(0, rawOffsetY)
    const elapsed = Math.max(1, now - state.lastTime)
    const movedEnough = Math.hypot(offsetX, rawOffsetY) > 4

    if (!movedEnough) return

    event.preventDefault()
    state.velocityX = ((event.clientX - state.lastX) / elapsed) * 1000
    state.velocityY = ((event.clientY - state.lastY) / elapsed) * 1000
    state.lastX = event.clientX
    state.lastY = event.clientY
    state.lastTime = now

    if (!state.intent && Math.hypot(offsetX, rawOffsetY) >= 8) {
      state.intent = rawOffsetY > 0 && Math.abs(rawOffsetY) > Math.abs(offsetX)
        ? 'vertical'
        : 'horizontal'

      if (state.intent === 'vertical' && activeSlide && !sourceHiddenForDragRef.current) {
        sourceHiddenForDragRef.current = true
        onClosing(activeSlide.id)
      }
    }

    if (state.intent === 'horizontal') {
      dragX.set(offsetX)
      dragY.set(0)
    } else if (state.intent === 'vertical') {
      dragX.set(0)
      dragY.set(rubberBandDismissOffset(offsetY))
      setActivePhoneSurfaceBackgroundProgress(offsetY / 120)
    }
  }, [activeSlide, dragX, dragY, onClosing, setActivePhoneSurfaceBackgroundProgress])

  const handlePointerEnd = useCallback((event: globalThis.PointerEvent) => {
    const state = dragState.current
    if (!state || state.pointerId !== event.pointerId) return

    const offsetX = event.clientX - state.startX
    const offsetY = Math.max(0, event.clientY - state.startY)

    const element = getGestureElement(event)
    if (state.captured && element.hasPointerCapture(event.pointerId)) {
      element.releasePointerCapture(event.pointerId)
    }

    dragState.current = null

    if (!state.captured) return
    completeDrag(state.intent, offsetX, offsetY, state.velocityX)
  }, [completeDrag])

  const handleMouseDown = useCallback((event: globalThis.MouseEvent) => {
    if (dragState.current || event.button !== 0) return

    const target = event.target
    if (!(target instanceof Element && target.closest('video'))) event.preventDefault()

    const state: DragState = {
      pointerId: -1,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
      lastTime: performance.now(),
      velocityX: 0,
      velocityY: 0,
      captured: true,
      intent: null,
    }

    setDragOwnerId(activeSlide?.id ?? null)
    dragState.current = state

    const handleWindowMouseMove = (mouseEvent: globalThis.MouseEvent) => {
      const currentState = dragState.current
      if (!currentState || currentState !== state) return

      const now = performance.now()
      const offsetX = mouseEvent.clientX - currentState.startX
      const rawOffsetY = mouseEvent.clientY - currentState.startY
      const offsetY = Math.max(0, rawOffsetY)
      const elapsed = Math.max(1, now - currentState.lastTime)

      if (Math.hypot(offsetX, rawOffsetY) <= 4) return

      mouseEvent.preventDefault()
      currentState.velocityX = ((mouseEvent.clientX - currentState.lastX) / elapsed) * 1000
      currentState.velocityY = ((mouseEvent.clientY - currentState.lastY) / elapsed) * 1000
      currentState.lastX = mouseEvent.clientX
      currentState.lastY = mouseEvent.clientY
      currentState.lastTime = now

      if (!currentState.intent && Math.hypot(offsetX, rawOffsetY) >= 8) {
        currentState.intent = rawOffsetY > 0 && Math.abs(rawOffsetY) > Math.abs(offsetX)
          ? 'vertical'
          : 'horizontal'

        if (currentState.intent === 'vertical' && activeSlide && !sourceHiddenForDragRef.current) {
          sourceHiddenForDragRef.current = true
          onClosing(activeSlide.id)
        }
      }

      if (currentState.intent === 'horizontal') {
        dragX.set(offsetX)
        dragY.set(0)
      } else if (currentState.intent === 'vertical') {
        dragX.set(0)
        dragY.set(rubberBandDismissOffset(offsetY))
        setActivePhoneSurfaceBackgroundProgress(offsetY / 120)
      }
    }

    const removeWindowListeners = () => {
      window.removeEventListener('mousemove', handleWindowMouseMove)
      window.removeEventListener('mouseup', handleWindowMouseUp)
      if (removeMouseDragListenersRef.current === removeWindowListeners) removeMouseDragListenersRef.current = null
    }

    const handleWindowMouseUp = (mouseEvent: globalThis.MouseEvent) => {
      removeWindowListeners()

      const currentState = dragState.current
      if (!currentState || currentState !== state) return

      dragState.current = null
      completeDrag(
        currentState.intent,
        mouseEvent.clientX - currentState.startX,
        Math.max(0, mouseEvent.clientY - currentState.startY),
        currentState.velocityX,
      )
    }

    removeMouseDragListenersRef.current?.()
    removeMouseDragListenersRef.current = removeWindowListeners
    window.addEventListener('mousemove', handleWindowMouseMove)
    window.addEventListener('mouseup', handleWindowMouseUp)
  }, [activeSlide, completeDrag, dragX, dragY, onClosing, setActivePhoneSurfaceBackgroundProgress])

  // Closing mid-drag (Escape, navigation) must not leave window listeners behind.
  useEffect(() => () => removeMouseDragListenersRef.current?.(), [])

  const startPan = useCallback((pointer: PhotoPointerPosition) => {
    photoGestureRef.current = {
      mode: 'pan',
      pointerId: pointer.pointerId,
      lastX: pointer.x,
      lastY: pointer.y,
      lastTime: performance.now(),
      velocityX: 0,
      velocityY: 0,
    }
  }, [])

  const startPhotoPinchGesture = useCallback((element: HTMLElement) => {
    const [first, second] = Array.from(photoPointersRef.current.values())
    if (!first || !second) return false

    const startDistance = getDistance(first, second)
    if (startDistance <= 0) return false

    const startZoom = getCurrentPhotoZoom()
    cancelLightboxDragForPhotoGesture()
    suppressSyntheticPhotoClick()
    setZoomValues(startZoom)
    photoTapCandidateRef.current = null
    photoLastTapRef.current = null
    photoGestureRef.current = {
      mode: 'pinch',
      pointerIds: [first.pointerId, second.pointerId],
      startDistance,
      startCenter: getCenter(first, second),
      startZoom,
    }

    for (const point of [first, second]) {
      try {
        element.setPointerCapture(point.pointerId)
      } catch {
        // The pointer may already have ended before the second contact is processed.
      }
    }

    return true
  }, [cancelLightboxDragForPhotoGesture, getCurrentPhotoZoom, setZoomValues, suppressSyntheticPhotoClick])

  const handlePhotoTap = useCallback((event: globalThis.PointerEvent) => {
    if (event.pointerType === 'mouse') return

    const candidate = photoTapCandidateRef.current
    const slideId = activeSlide?.id
    if (!candidate || !slideId || candidate.pointerId !== event.pointerId || candidate.moved) return

    const now = performance.now()
    const lastTap = photoLastTapRef.current
    const endPoint = { x: event.clientX, y: event.clientY }
    if (now - candidate.startTime > PHOTO_TAP_MAX_DURATION_MS) return

    if (
      lastTap
      && lastTap.slideId === slideId
      && now - lastTap.time <= PHOTO_DOUBLE_TAP_DELAY_MS
      && Math.hypot(endPoint.x - lastTap.x, endPoint.y - lastTap.y) <= PHOTO_DOUBLE_TAP_DISTANCE
    ) {
      event.preventDefault()
      event.stopPropagation()
      photoLastTapRef.current = null
      photoDoubleTapTimeRef.current = now
      togglePhotoZoomAtPoint(endPoint)
      return
    }

    photoLastTapRef.current = {
      slideId,
      time: now,
      x: endPoint.x,
      y: endPoint.y,
    }
  }, [activeSlide?.id, togglePhotoZoomAtPoint])

  const handlePhotoPointerDown = useCallback((event: globalThis.PointerEvent) => {
    if (!activeSlide) return
    if (event.pointerType === 'mouse' && event.button !== 0) return

    const element = getGestureElement(event)
    // Beside the content a mouse only closes; a finger there can still pinch or swipe.
    if (element === event.currentTarget && event.pointerType !== 'touch') return

    const interactive = isInteractiveTarget(event.target)
    if (interactive && event.pointerType !== 'touch') return

    const pointer = { pointerId: event.pointerId, x: event.clientX, y: event.clientY }
    photoPointersRef.current.set(event.pointerId, pointer)

    if (!photoGestureRef.current || photoGestureRef.current.mode === 'pan') {
      if (photoPointersRef.current.size >= 2 && startPhotoPinchGesture(element)) {
        event.preventDefault()
        event.stopPropagation()
        return
      }
    }

    // One finger on a control belongs to the control; it only counts towards a pinch.
    if (interactive || photoGestureRef.current) return

    photoTapCandidateRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startTime: performance.now(),
      moved: false,
    }

    const currentZoom = getCurrentPhotoZoom()
    if (isZoomed(currentZoom.scale)) {
      event.preventDefault()
      event.stopPropagation()
      cancelLightboxDragForPhotoGesture()
      setZoomValues(currentZoom)

      try {
        element.setPointerCapture(event.pointerId)
      } catch {
        // Some browsers can reject capture for synthetic or already-ended pointers.
      }

      startPan(pointer)
      return
    }

    handlePointerDown(event)
  }, [
    activeSlide,
    cancelLightboxDragForPhotoGesture,
    getCurrentPhotoZoom,
    handlePointerDown,
    setZoomValues,
    startPan,
    startPhotoPinchGesture,
  ])

  const handlePhotoPointerMove = useCallback((event: globalThis.PointerEvent) => {
    const pointer = photoPointersRef.current.get(event.pointerId)
    if (!pointer) return
    pointer.x = event.clientX
    pointer.y = event.clientY

    const candidate = photoTapCandidateRef.current
    if (
      candidate
      && candidate.pointerId === event.pointerId
      && Math.hypot(event.clientX - candidate.startX, event.clientY - candidate.startY) > PHOTO_TAP_MOVE_TOLERANCE
    ) {
      candidate.moved = true
    }

    const gesture = photoGestureRef.current
    if (gesture?.mode === 'pinch') {
      const first = photoPointersRef.current.get(gesture.pointerIds[0])
      const second = photoPointersRef.current.get(gesture.pointerIds[1])
      if (!first || !second || !gesture.pointerIds.includes(event.pointerId)) return

      event.preventDefault()
      event.stopPropagation()
      suppressSyntheticPhotoClick()

      const { content, viewport } = getZoomBounds()
      const scale = resistScale(
        gesture.startZoom.scale * (getDistance(first, second) / gesture.startDistance),
        content,
        viewport,
      )
      setZoomValues(anchorZoom(gesture.startZoom, scale, gesture.startCenter, getCenter(first, second), viewport))
      return
    }

    if (gesture?.mode === 'pan') {
      if (gesture.pointerId !== event.pointerId) return

      event.preventDefault()
      event.stopPropagation()
      const now = performance.now()
      const step = { x: event.clientX - gesture.lastX, y: event.clientY - gesture.lastY }
      const elapsed = Math.max(1, now - gesture.lastTime)
      gesture.velocityX = gesture.velocityX * 0.4 + (step.x / elapsed) * 1000 * 0.6
      gesture.velocityY = gesture.velocityY * 0.4 + (step.y / elapsed) * 1000 * 0.6
      gesture.lastX = event.clientX
      gesture.lastY = event.clientY
      gesture.lastTime = now

      const { content, viewport } = getZoomBounds()
      setZoomValues(panZoomBy(getCurrentPhotoZoom(), step, content, viewport))
      return
    }

    handlePointerMove(event)
  }, [
    getCurrentPhotoZoom,
    getZoomBounds,
    handlePointerMove,
    setZoomValues,
    suppressSyntheticPhotoClick,
  ])

  const handlePhotoPointerEnd = useCallback((event: globalThis.PointerEvent) => {
    if (!photoPointersRef.current.delete(event.pointerId)) return

    const gesture = photoGestureRef.current
    const candidate = photoTapCandidateRef.current
    const isCancel = event.type === 'pointercancel'
    const isTap = !isCancel && candidate?.pointerId === event.pointerId && !candidate.moved

    if (!gesture) {
      handlePointerEnd(event)
      if (isTap) handlePhotoTap(event)
      photoTapCandidateRef.current = null
      return
    }

    const ownsGesture = gesture.mode === 'pinch'
      ? gesture.pointerIds.includes(event.pointerId)
      : gesture.pointerId === event.pointerId
    if (!ownsGesture) return

    event.preventDefault()
    event.stopPropagation()
    const element = getGestureElement(event)
    if (element.hasPointerCapture(event.pointerId)) element.releasePointerCapture(event.pointerId)
    photoGestureRef.current = null

    if (isTap) {
      settlePhotoZoom()
      handlePhotoTap(event)
      photoTapCandidateRef.current = null
      return
    }
    photoTapCandidateRef.current = null

    if (gesture.mode === 'pinch') {
      suppressSyntheticPhotoClick()
      const remainingId = gesture.pointerIds.find((pointerId) => pointerId !== event.pointerId)
      const remaining = remainingId === undefined ? undefined : photoPointersRef.current.get(remainingId)
      // Lifting one finger carries on as a pan, without a jump.
      if (remaining && isZoomed(getCurrentPhotoZoom().scale)) startPan(remaining)
      else settlePhotoZoom()
      return
    }

    suppressSyntheticPhotoClick()
    const thrown = !isCancel && performance.now() - gesture.lastTime < PAN_REST_BEFORE_RELEASE_MS
    const currentZoom = getCurrentPhotoZoom()
    const { content, viewport } = getZoomBounds()
    const resting = clampZoom(currentZoom, content, viewport)
    const pastEdge = resting.x !== currentZoom.x || resting.y !== currentZoom.y
    if (!thrown || pastEdge || resting.scale !== currentZoom.scale) {
      settlePhotoZoom()
      return
    }

    applyPhotoZoomValues(
      glideZoom(currentZoom, { x: gesture.velocityX, y: gesture.velocityY }),
      { transition: GLIDE_TRANSITION },
    )
  }, [
    applyPhotoZoomValues,
    getCurrentPhotoZoom,
    getZoomBounds,
    handlePhotoTap,
    handlePointerEnd,
    settlePhotoZoom,
    startPan,
    suppressSyntheticPhotoClick,
  ])

  const handlePhotoMouseDown = useCallback((event: globalThis.MouseEvent) => {
    if (!activeSlide || isInteractiveTarget(event.target) || getGestureElement(event) === event.currentTarget) return

    if (isZoomed(getCurrentPhotoZoom().scale) || photoGestureRef.current) {
      event.preventDefault()
      event.stopPropagation()
      return
    }

    handleMouseDown(event)
  }, [activeSlide, getCurrentPhotoZoom, handleMouseDown])

  const handlePhotoDoubleClick = useCallback((event: globalThis.MouseEvent) => {
    if (!activeSlide || isInteractiveTarget(event.target) || getGestureElement(event) === event.currentTarget) return
    // A touch double tap already zoomed as the finger lifted.
    if (performance.now() - photoDoubleTapTimeRef.current < PHOTO_SYNTHETIC_CLICK_SUPPRESS_MS) return

    event.preventDefault()
    event.stopPropagation()
    photoTapCandidateRef.current = null
    photoLastTapRef.current = null
    togglePhotoZoomAtPoint({ x: event.clientX, y: event.clientY })
  }, [activeSlide, togglePhotoZoomAtPoint])

  const handlePhotoWheel = useCallback((event: globalThis.WheelEvent) => {
    if (!activeSlide) return

    const currentZoom = getCurrentPhotoZoom()
    const shouldZoom = event.ctrlKey
    if (!shouldZoom && !isZoomed(currentZoom.scale)) return

    event.preventDefault()
    event.stopPropagation()
    cancelLightboxDragForPhotoGesture()
    suppressSyntheticPhotoClick()

    const deltaY = getNormalizedWheelDelta(event.deltaY, event.deltaMode)
    if (shouldZoom) {
      const { content, viewport } = getZoomBounds()
      const point = { x: event.clientX, y: event.clientY }
      const { scale } = clampZoom(
        { ...currentZoom, scale: currentZoom.scale * Math.exp(-deltaY * PHOTO_TRACKPAD_PINCH_SENSITIVITY) },
        content,
        viewport,
      )
      applyPhotoZoomValues(anchorZoom(currentZoom, scale, point, point, viewport))
    } else {
      applyPhotoZoomValues({
        x: currentZoom.x - getNormalizedWheelDelta(event.deltaX, event.deltaMode),
        y: currentZoom.y - deltaY,
        scale: currentZoom.scale,
      })
    }
    schedulePhotoWheelSettle()
  }, [
    activeSlide,
    applyPhotoZoomValues,
    cancelLightboxDragForPhotoGesture,
    getCurrentPhotoZoom,
    getZoomBounds,
    schedulePhotoWheelSettle,
    suppressSyntheticPhotoClick,
  ])

  // Safari reports trackpad pinches as gesture events. On iPhone it sends them
  // alongside the touches, which already drive the zoom.
  const handlePhotoNativeGestureStart = useCallback((event: Event) => {
    event.preventDefault()
    if (!activeSlide || photoPointersRef.current.size > 0) return

    event.stopPropagation()
    cancelLightboxDragForPhotoGesture()
    suppressSyntheticPhotoClick()
    photoTrackpadGestureRef.current = {
      startZoom: getCurrentPhotoZoom(),
      point: getPhotoGestureEventPoint(event as PhotoNativeGestureEvent),
    }
  }, [
    activeSlide,
    cancelLightboxDragForPhotoGesture,
    getCurrentPhotoZoom,
    getPhotoGestureEventPoint,
    suppressSyntheticPhotoClick,
  ])

  const handlePhotoNativeGestureChange = useCallback((event: Event) => {
    event.preventDefault()
    const gesture = photoTrackpadGestureRef.current
    const gestureScale = (event as PhotoNativeGestureEvent).scale ?? 1
    if (!gesture || gestureScale <= 0) return

    event.stopPropagation()
    suppressSyntheticPhotoClick()
    const { content, viewport } = getZoomBounds()
    const scale = resistScale(gesture.startZoom.scale * gestureScale, content, viewport)
    setZoomValues(anchorZoom(gesture.startZoom, scale, gesture.point, gesture.point, viewport))
  }, [getZoomBounds, setZoomValues, suppressSyntheticPhotoClick])

  const handlePhotoNativeGestureEnd = useCallback((event: Event) => {
    event.preventDefault()
    if (!photoTrackpadGestureRef.current) return

    event.stopPropagation()
    suppressSyntheticPhotoClick()
    photoTrackpadGestureRef.current = null
    settlePhotoZoom()
  }, [settlePhotoZoom, suppressSyntheticPhotoClick])

  // Listen on the whole stage, since fingers often land beside a wide image, and
  // natively, since React's wheel listeners cannot stop the browser's own zoom.
  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return

    const controller = new AbortController()
    const options = { passive: false, signal: controller.signal }
    stage.addEventListener('pointerdown', handlePhotoPointerDown, options)
    stage.addEventListener('pointermove', handlePhotoPointerMove, options)
    stage.addEventListener('pointerup', handlePhotoPointerEnd, options)
    stage.addEventListener('pointercancel', handlePhotoPointerEnd, options)
    stage.addEventListener('mousedown', handlePhotoMouseDown, options)
    stage.addEventListener('dblclick', handlePhotoDoubleClick, options)
    stage.addEventListener('wheel', handlePhotoWheel, options)
    stage.addEventListener('gesturestart', handlePhotoNativeGestureStart, options)
    stage.addEventListener('gesturechange', handlePhotoNativeGestureChange, options)
    stage.addEventListener('gestureend', handlePhotoNativeGestureEnd, options)
    return () => controller.abort()
  }, [
    handlePhotoDoubleClick,
    handlePhotoMouseDown,
    handlePhotoNativeGestureChange,
    handlePhotoNativeGestureEnd,
    handlePhotoNativeGestureStart,
    handlePhotoPointerDown,
    handlePhotoPointerEnd,
    handlePhotoPointerMove,
    handlePhotoWheel,
    lightboxMounted,
    mounted,
  ])

  useEffect(() => {
    if (!lightboxMounted) return

    const originalOverflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        if (infoPopoverOpen) {
          setInfoPopoverOpen(false)
          return
        }
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
        close()
      }
      if (event.key === 'ArrowLeft') navigate(-1)
      if (event.key === 'ArrowRight') navigate(1)
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.documentElement.style.overflow = originalOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [close, infoPopoverOpen, lightboxMounted, navigate])

  // Behave as a modal: focus moves in, the page behind is inert, and focus
  // returns to whatever opened the lightbox.
  useEffect(() => {
    const root = lightboxRootRef.current
    if (!open || !root) return
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const background = Array.from(document.body.children)
      .filter((element): element is HTMLElement => element instanceof HTMLElement && element !== root && !element.inert)
    background.forEach((element) => { element.inert = true })
    ;(closeButtonRef.current || root).focus({ preventScroll: true })
    return () => {
      background.forEach((element) => { element.inert = false })
      if (!previousFocus) return
      // Hand focus back without a ring; it reappears once the visitor tabs away and back.
      previousFocus.dataset.focusRestored = ''
      previousFocus.addEventListener('blur', () => { delete previousFocus.dataset.focusRestored }, { once: true })
      previousFocus.focus({ preventScroll: true, focusVisible: false } as FocusOptions)
    }
    // The portal renders a commit after `open` flips, so wait for it as well.
  }, [lightboxMounted, mounted, open])

  const lightbox = lightboxMounted ? (
    <div
      ref={lightboxRootRef}
      role="dialog"
      aria-modal="true"
      aria-label="Media viewer"
      tabIndex={-1}
      className={cn(
        'fixed inset-0 z-[100010] overflow-hidden text-text-strong',
        open ? '' : 'pointer-events-none',
      )}
      onClick={(event) => {
        if (performance.now() < suppressLightboxClickUntilRef.current) {
          event.preventDefault()
          event.stopPropagation()
          return
        }
        if (!open) return
        if (infoPopoverOpen) {
          setInfoPopoverOpen(false)
          return
        }
        close()
      }}
    >
      <motion.div
        className="pointer-events-none absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: open ? 1 : 0 }}
        transition={open ? { ...FADE_TRANSITION, delay: BACKDROP_FADE_DELAY_SECONDS } : FADE_TRANSITION}
        style={{ willChange: 'opacity' }}
      >
        <motion.div className="absolute inset-0 bg-white dark:bg-black" style={{ opacity: backdropOpacity }} />
      </motion.div>

      {activeSlide && (
        <>
          <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex justify-end p-3 tablet:p-5 desktop:p-10">
            <button
              ref={closeButtonRef}
              type="button"
              aria-label="Close lightbox"
              className="pointer-events-auto flex size-10 items-center justify-center rounded-full bg-floating backdrop-blur-[40px] transition-colors hover:bg-hover"
              onClick={(event) => {
                event.stopPropagation()
                close()
              }}
            >
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          {slides.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous module"
                className="absolute left-3 top-1/2 z-20 hidden size-10 -translate-y-1/2 items-center justify-center rounded-full bg-floating backdrop-blur-[40px] transition-colors hover:bg-hover tablet:flex desktop:left-10"
                onClick={(event) => {
                  event.stopPropagation()
                  navigate(-1)
                }}
              >
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 18l-6-6 6-6" />
                </svg>
              </button>
              <button
                type="button"
                aria-label="Next module"
                className="absolute right-3 top-1/2 z-20 hidden size-10 -translate-y-1/2 items-center justify-center rounded-full bg-floating backdrop-blur-[40px] transition-colors hover:bg-hover tablet:flex desktop:right-10"
                onClick={(event) => {
                  event.stopPropagation()
                  navigate(1)
                }}
              >
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 18l6-6-6-6" />
                </svg>
              </button>
            </>
          )}

          {activeSlide.likeTargetId && (
            <div
              className={cn(
                'pointer-events-none absolute z-20 flex',
                activeSlideIsPhoto
                  ? 'bottom-[calc(1.125rem+env(safe-area-inset-bottom))] left-0 justify-start px-5 tablet:bottom-[calc(1.5rem+env(safe-area-inset-bottom))] tablet:px-10'
                  : 'inset-x-0 bottom-[calc(1rem+env(safe-area-inset-bottom))] justify-center px-4 tablet:bottom-6',
              )}
            >
              <div className="pointer-events-auto text-text-strong">
                <ModuleLikeButton targetId={activeSlide.likeTargetId} />
              </div>
            </div>
          )}

          <PhotoLightboxMeta
            info={activeSlide.photoInfo}
            infoOpen={infoPopoverOpen}
            prefersReducedMotion={prefersReducedMotion}
            onToggleInfo={() => setInfoPopoverOpen((value) => !value)}
            onCloseInfo={() => setInfoPopoverOpen(false)}
          />
        </>
      )}

      <div ref={stageRef} className="absolute inset-0 touch-none overflow-hidden">
        <AnimatePresence initial={false} mode="sync">
          {renderedSlide && (
            <ModuleLightboxSlideView
              key={renderedSlide.id}
              slide={renderedSlide}
              direction={direction}
              transitionMode={transitionMode}
              closing={isClosing}
              prefersReducedMotion={prefersReducedMotion}
              entrySourceRect={entrySourceRect}
              exitSourceRect={exitSourceRect}
              sourceAspectRatio={renderedSlideSourceAspectRatio}
              movableSurface={renderedMovableSurface}
              activeSlideIsFramed={renderedSlideIsFramed}
              activeSlideUsesMeasuredAspect={renderedSlideUsesMeasuredAspect}
              activeSlideTransition={activeSlideTransition}
              photoZoomed={photoZoomed}
              photoZoomTargetRef={photoZoomTargetRef}
              photoZoomX={photoZoomX}
              photoZoomY={photoZoomY}
              photoZoomScale={photoZoomScale}
              onSourceReady={onSourceReady}
              onSourceReveal={onSourceReveal}
              ownsDrag={renderedSlide.id === dragOwnerId}
              swipeOffset={swipeOffset}
              dragX={dragX}
              dragY={dragY}
              dragScale={dragScale}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  ) : null

  if (!mounted) return null

  return createPortal(lightbox, document.body)
}
