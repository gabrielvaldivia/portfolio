import { hasFloatingAddressBar } from './floatingAddressBar'

type Size = { width: number; height: number }
type Rect = Size & { left: number; top: number }
type Edges = { top: number; right: number; bottom: number; left: number }

/** Enough for the status bar, plus the address bar when it is at the top. */
const MAX_TOP_BLEED = 120

/**
 * How far the screen goes past the page's visible area, behind iPhone Safari's own controls.
 * Safari doesn't say how much of that is on which side, so this can reach past the screen.
 */
export function screenBleed(userAgent: string, viewport: Size, screen: Size): Edges {
  if (!hasFloatingAddressBar(userAgent)) return { top: 0, right: 0, bottom: 0, left: 0 }
  // An iPhone reports its upright size whichever way it is held.
  const sideways = viewport.width > viewport.height
  const long = Math.max(screen.width, screen.height)
  const short = Math.min(screen.width, screen.height)
  const x = Math.max(0, (sideways ? long : short) - viewport.width)
  const y = Math.max(0, (sideways ? short : long) - viewport.height)
  return { top: Math.min(y, MAX_TOP_BLEED), right: x, bottom: y, left: sideways ? x : 0 }
}

/** Where a photo of this shape sits when it covers a box, keeping the focus point near the middle. */
function cover(box: Size, aspectRatio: number, focus: { x: number; y: number }): Rect {
  const width = Math.max(box.width, box.height * aspectRatio)
  const height = width / aspectRatio
  const place = (space: number, size: number, at: number) => Math.min(0, Math.max(space - size, space / 2 - size * at))
  return { left: place(box.width, width, focus.x), top: place(box.height, height, focus.y), width, height }
}

/**
 * A photo filling the screen, and the clip and transform that put it exactly over its thumbnail.
 * The layer is placed in the page, because Safari cuts a fixed one off above its address bar.
 */
export function fullscreenPhotoFrame({ thumbnail, thumbnailOffset, radius, viewport, scroll, bleed, aspectRatio, focus }: {
  /** The thumbnail's box on screen. Its photo covers it, centered, then moved down by the offset. */
  thumbnail: Rect
  thumbnailOffset: number
  radius: number
  viewport: Size
  scroll: { x: number; y: number }
  bleed: Edges
  aspectRatio: number
  focus: { x: number; y: number }
}) {
  const layer = {
    left: scroll.x - bleed.left,
    top: scroll.y - bleed.top,
    width: viewport.width + bleed.left + bleed.right,
    height: viewport.height + bleed.top + bleed.bottom,
  }
  const photo = cover(layer, aspectRatio, focus)
  const left = thumbnail.left + bleed.left
  const top = thumbnail.top + bleed.top
  const right = layer.width - left - thumbnail.width
  const bottom = layer.height - top - thumbnail.height
  const width = Math.max(thumbnail.width, thumbnail.height * aspectRatio)
  const x = left + (thumbnail.width - width) / 2 - photo.left
  const y = top + (thumbnail.height - width / aspectRatio) / 2 + thumbnailOffset - photo.top
  return {
    layer,
    photo,
    clipPath: `inset(${top}px ${right}px ${bottom}px ${left}px round ${radius}px)`,
    transform: `translate(${x}px, ${y}px) scale(${width / photo.width})`,
  }
}
