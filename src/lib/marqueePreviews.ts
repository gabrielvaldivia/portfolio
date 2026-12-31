import previews from '@/data/marquee-previews.json'

export type MarqueePreview = { image: string; video?: string }

/**
 * The small copies of a card's media, made by `npm run marquee:previews`. They sit in the same
 * storage as the original. Work liked since the last run has none and shows its original.
 */
export function getMarqueePreview(url: string, entries: Record<string, MarqueePreview> = previews): MarqueePreview | undefined {
  const entry = entries[url]
  if (!entry || !URL.canParse(url)) return undefined
  const at = (file: string) => new URL(`/marquee/${file}`, url).href
  return { image: at(entry.image), ...(entry.video ? { video: at(entry.video) } : {}) }
}
