export type ZoomPoint = { x: number; y: number }
export type ZoomValues = ZoomPoint & { scale: number }
export type ZoomSize = { width: number; height: number }

const MAX_SCALE = 6
const ZOOM_EPSILON = 0.01
const SCALE_RESISTANCE = 0.4
const PAN_RESISTANCE = 0.35
const GLIDE_SECONDS = 0.15

export function isZoomed(scale: number) {
  return scale > 1 + ZOOM_EPSILON
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

/** The scale that makes the content cover the viewport. */
export function getFillScale(content: ZoomSize, viewport: ZoomSize) {
  return Math.max(viewport.width / content.width, viewport.height / content.height)
}

function getMaxScale(content: ZoomSize, viewport: ZoomSize) {
  return Math.max(MAX_SCALE, getFillScale(content, viewport))
}

function getPanLimit(contentLength: number, viewportLength: number, scale: number) {
  return Math.max(0, (contentLength * scale - viewportLength) / 2)
}

/** Where a zoom comes to rest: never smaller than the fitted view, never past an edge. */
export function clampZoom(values: ZoomValues, content: ZoomSize, viewport: ZoomSize): ZoomValues {
  const scale = clamp(values.scale, 1, getMaxScale(content, viewport))
  if (!isZoomed(scale)) return { x: 0, y: 0, scale: 1 }

  const maxX = getPanLimit(content.width, viewport.width, scale)
  const maxY = getPanLimit(content.height, viewport.height, scale)
  return {
    // `|| 0` keeps a centred axis at 0 rather than -0.
    x: clamp(values.x, -maxX, maxX) || 0,
    y: clamp(values.y, -maxY, maxY) || 0,
    scale,
  }
}

/** Lets a pinch stretch a little past its limits, with growing resistance. */
export function resistScale(scale: number, content: ZoomSize, viewport: ZoomSize) {
  const max = getMaxScale(content, viewport)
  if (scale < 1) return Math.pow(Math.max(scale, 0.01), SCALE_RESISTANCE)
  if (scale > max) return max * Math.pow(scale / max, SCALE_RESISTANCE)
  return scale
}

/** Moves by a finger's latest step, slowing it once the content's edge is already in view. */
export function panZoomBy(values: ZoomValues, step: ZoomPoint, content: ZoomSize, viewport: ZoomSize): ZoomValues {
  const move = (position: number, delta: number, limit: number) => {
    const pullsPastEdge = Math.abs(position) >= limit && Math.sign(delta) === (Math.sign(position) || Math.sign(delta))
    return position + delta * (pullsPastEdge ? PAN_RESISTANCE : 1)
  }

  return {
    x: move(values.x, step.x, getPanLimit(content.width, viewport.width, values.scale)),
    y: move(values.y, step.y, getPanLimit(content.height, viewport.height, values.scale)),
    scale: values.scale,
  }
}

/** Where a pan glides to when the finger lets go at this speed, in pixels per second. */
export function glideZoom(values: ZoomValues, velocity: ZoomPoint): ZoomValues {
  return {
    x: values.x + velocity.x * GLIDE_SECONDS,
    y: values.y + velocity.y * GLIDE_SECONDS,
    scale: values.scale,
  }
}

/**
 * Scales around a point on screen, so whatever was under `from` ends up under
 * `to`. Offsets are measured from the centre of the viewport.
 */
export function anchorZoom(start: ZoomValues, scale: number, from: ZoomPoint, to: ZoomPoint, viewport: ZoomSize): ZoomValues {
  const ratio = scale / Math.max(0.01, start.scale)
  const centerX = viewport.width / 2
  const centerY = viewport.height / 2
  return {
    x: to.x - centerX - (from.x - centerX - start.x) * ratio,
    y: to.y - centerY - (from.y - centerY - start.y) * ratio,
    scale,
  }
}
