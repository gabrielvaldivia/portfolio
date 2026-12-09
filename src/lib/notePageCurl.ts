/** How far the fold leans when a page is held by its corner. Held by the middle, it folds straight. */
const lean = 0.3

export type Fold = { x: number; y: number; angle: number }
/** Where the page edge was taken hold of, and the height it has been pulled to since. */
export type Grip = { from: number; y: number }

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))

/**
 * The fold line at a point in the turn, from 0 (page flat) to 1 (page turned).
 * It is the crease paper makes when its edge is carried to the grip's height: halfway between where the
 * edge was and where it is now, tilted towards the nearer corner and by any pull up or down.
 */
export function getFold({ progress, grip, spine, width, height }: { progress: number; grip: Grip; spine: number; width: number; height: number }): Fold {
  const sheet = width - spine
  const carried = 2 * sheet * progress
  // -1 at the top corner, 1 at the bottom.
  const corner = clamp(2 * grip.from / height - 1, -1, 1)
  const pull = (grip.from - grip.y) / (carried + 60)
  const give = 0.35 * (1 - Math.abs(corner))
  let slant = clamp(lean * corner * (1 - progress) + pull, -give - Math.max(0, -corner), give + Math.max(0, corner))
  // Ease in, so the corner does not jump up when the page is first touched.
  slant *= Math.min(1, progress / 0.06)
  // The page is bound: the fold may reach the spine at one end but never cross it.
  const room = slant > 0 ? height - grip.y : grip.y
  if (room > 0) slant = clamp(slant, -sheet * (1 - progress) / room, sheet * (1 - progress) / room)
  return {
    x: width - carried / 2 + (grip.y - height / 2) * slant + slant * slant * carried / 2,
    y: height / 2,
    angle: Math.atan(slant),
  }
}

/** A still copy of one spread. Copying the DOM keeps the text sharp and needs no screenshot. */
export function copySpread(flow: HTMLElement, left: number) {
  const page = document.createElement('div')
  page.className = 'note-curl-page'
  const copy = flow.cloneNode(true) as HTMLElement
  copy.querySelectorAll('.note-book-spread, [data-note-actions]').forEach((element) => element.remove())
  copy.querySelectorAll('iframe').forEach((frame) => frame.removeAttribute('src'))
  copy.querySelectorAll('img').forEach((image) => { image.decoding = 'sync' })
  copy.style.left = `${-left}px`
  page.append(copy)
  return page
}

function layer(className: string, ...children: Node[]) {
  const element = document.createElement('div')
  element.className = className
  element.append(...children)
  return element
}

export type PageCurl = { set: (progress: number, grip: Grip) => void; remove: () => void }

/**
 * Folds `front` over to show `back`. Whatever is below the curl is the page being revealed.
 * Only transforms, opacity and one clip change per frame, so the text is never laid out again.
 */
export function createPageCurl({ host, front, back, under, spine }: {
  host: HTMLElement
  front: HTMLElement
  /** The next left-hand page. Without one, the front shows faintly through the paper. */
  back?: HTMLElement
  /** Covers the live page when it is not the one being revealed. */
  under?: HTMLElement
  spine: number
}): PageCurl {
  const width = window.innerWidth
  const height = window.innerHeight
  const sheet = width - spine
  const size = 2 * (width + height)
  const shade = Math.min(sheet * 0.4, 200)

  let reverse = back
  if (!reverse) {
    reverse = front.cloneNode(true) as HTMLElement
    reverse.classList.add('note-curl-through')
    reverse.style.transform = `matrix(-1, 0, 0, 1, ${2 * spine}, 0)`
  }
  const fold = layer('note-curl-shade')
  fold.style.cssText = `width: ${shade}px; height: ${size}px`
  const ink = layer('note-curl-layer', reverse)
  ink.style.left = `${sheet - spine}px`
  // Fades with the shadows, so the page lands the same color as the one it becomes.
  const tint = layer('note-curl-tint')
  const flap = layer('note-curl-flap', tint, ink)
  const ends = layer('note-curl-layer', fold)
  ends.style.left = ink.style.left
  flap.append(ends)
  const cast = layer('note-curl-cast')
  flap.style.cssText = cast.style.cssText = `left: ${spine - sheet}px; width: ${sheet}px; height: ${height}px`
  const turning = layer('note-curl-layer', cast, flap)
  const flat = layer('note-curl-paper', front)
  const clip = layer('note-curl-clip', flat, turning)
  const drop = layer('note-curl-drop')
  drop.style.height = `${size}px`
  const root = layer('note-curl', ...(under ? [layer('note-curl-paper', under)] : []), drop, clip)
  root.inert = true
  root.setAttribute('aria-hidden', 'true')

  function set(progress: number, grip: Grip) {
    const { x, y, angle } = getFold({ progress, grip, spine, width, height })
    const depth = String(Math.min(1, Math.sin(Math.PI * progress) * 2.5))
    // Everything past the fold has lifted. Clipping in place keeps the flat text pixel-exact.
    const slant = y * Math.tan(angle)
    clip.style.clipPath = `polygon(0 0, ${x + slant}px 0, ${x - slant}px 100%, 0 100%)`
    // Reflecting across the fold and then the spine is a plain rotation, so the back reads normally.
    turning.style.transform = `translate(${x}px, ${y}px) rotate(${2 * angle}rad) translate(${x - 2 * spine}px, ${-y}px)`
    fold.style.transform = `translate(${2 * spine - x}px, ${y}px) rotate(${-angle}rad) translate(${-shade}px, ${-size / 2}px)`
    drop.style.transform = `translate(${x}px, ${y}px) rotate(${angle}rad) translate(-1px, ${-size / 2}px)`
    cast.style.opacity = tint.style.opacity = fold.style.opacity = drop.style.opacity = depth
  }

  host.append(root)
  return { set, remove: () => root.remove() }
}
