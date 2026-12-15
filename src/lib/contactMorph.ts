/** Viewport edges of the in-page form card and of the floating button's resting place. */
type MorphInput = {
  card: { top: number; bottom: number; width: number; height: number }
  cardRadius: number
  pill: { top: number; bottom: number; width: number }
  /** 0 is the button at rest, 1 the whole form. */
  progress: number
}

export type ContactMorph = {
  clipPath: string
  cardOpacity: number
  contentOpacity: number
  pillOpacity: number
}

/** How far the form's top rises above the button's before the button opens into it. */
const DOCK_DISTANCE = 72
/** Scrolling back, the form lets go a little later, so it cannot flicker around one point. */
const RELEASE_DISTANCE = 24

const clamp = (value: number) => Math.min(1, Math.max(0, value))
const mix = (from: number, to: number, progress: number) => from + (to - from) * progress
const px = (value: number) => `${Math.round(value * 100) / 100}px`

/** Whether the button should be the form at this scroll position. There is nothing in between. */
export function isContactDocked(cardTop: number, pillTop: number, wasDocked: boolean) {
  return pillTop - cardTop >= (wasDocked ? RELEASE_DISTANCE : DOCK_DISTANCE)
}

/**
 * One frame of the Contact button opening into the form. The visible part of the
 * card starts as the button's outline and each edge moves to the card's own.
 */
export function contactMorph({ card, cardRadius, pill, progress }: MorphInput): ContactMorph {
  if (progress <= 0) return { clipPath: 'none', cardOpacity: 0, contentOpacity: 0, pillOpacity: 1 }
  // Whole, the card keeps its own rounded corners and focus rings are not cut off.
  if (progress >= 1) return { clipPath: 'none', cardOpacity: 1, contentOpacity: 1, pillOpacity: 0 }

  const inset = (distance: number) => px(Math.max(0, mix(distance, 0, progress)))
  const top = inset(pill.top - card.top)
  const sides = inset((card.width - pill.width) / 2)
  const bottom = inset(card.bottom - pill.bottom)
  const radius = px(mix((pill.bottom - pill.top) / 2, cardRadius, progress))

  return {
    clipPath: `inset(${top} ${sides} ${bottom} round ${radius})`,
    // The card appears almost at once, while it is still hidden by the button.
    cardOpacity: clamp(progress / 0.08),
    // The fields wait until the card is nearly wide enough to show them whole.
    contentOpacity: clamp((progress - 0.5) / 0.4),
    pillOpacity: 1 - clamp(progress / 0.3),
  }
}
