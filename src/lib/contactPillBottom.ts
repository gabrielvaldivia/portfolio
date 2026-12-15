import { hasFloatingAddressBar } from './floatingAddressBar'

/**
 * iPhone Safari ends the page 16px above its floating address bar, and 12px above the small one it
 * shrinks to, so 10px from the bottom looked like 26px. 4px is as low as the button can go: closer
 * to that edge, Safari cuts it off and fills the space below with a solid band.
 * With the bar at the top, or sideways, the home indicator has an inset and 10px is already right.
 */
const ABOVE_SAFARI_BAR = 'clamp(4px, env(safe-area-inset-bottom), 10px)'

/** How far the Contact button sits from the bottom of the page. */
export function contactPillBottom(userAgent: string) {
  return hasFloatingAddressBar(userAgent) ? ABOVE_SAFARI_BAR : '10px'
}
