import type { LikedWorkMarqueeItem } from '@/components/LikedWorkMarquee'
import { splitIntoAlternatingRows } from '@/lib/likedWorkRows'
import { getMarqueePreview } from '@/lib/marqueePreviews'
import { getModuleLikeFeed } from '@/lib/moduleLikeActivity'
import { slimResponsiveImageSizes } from '@/lib/responsiveImage'

export type LikedWorkRows = [LikedWorkMarqueeItem[], LikedWorkMarqueeItem[]]

/** Cards per row in the page HTML: enough to fill a 2560px screen, which shows at most 12. */
export const INITIAL_LIKED_WORK_PER_ROW = 16

/** Most-liked first, alternating rows, with each project's cards kept apart. */
export function splitLikedWorkRows(items: LikedWorkMarqueeItem[]): [LikedWorkMarqueeItem[], LikedWorkMarqueeItem[]] {
  // Cards from one project share a page, so the path without its module hash identifies the project.
  return splitIntoAlternatingRows(items, (item) => item.href.split('#')[0])
}

export function buildLikedWorkMarqueeItems(items: any[]): LikedWorkMarqueeItem[] {
  return items.flatMap((item, index) => {
    const target = item?.target
    const thumbnail = target?.thumbnail
    const type = thumbnail?.type
    const url = typeof thumbnail?.url === 'string' ? thumbnail.url : ''
    const href = typeof target?.href === 'string' ? target.href : ''
    const likeCount = Math.max(0, Math.trunc(Number(item.likeCount) || 0))

    if (
      (type !== 'image' && type !== 'video')
      || !url
      || !href
      || href === '#'
      || likeCount < 1
      || href.startsWith('/photos/')
    ) return []

    const frame = thumbnail.frame?.url && thumbnail.frame?.aspectRatio
      ? {
          id: String(thumbnail.frame.id || 'frame'),
          url: getMarqueePreview(String(thumbnail.frame.url))?.image ?? String(thumbnail.frame.url),
          aspectRatio: String(thumbnail.frame.aspectRatio),
          screen: thumbnail.frame.screen || {},
        }
      : undefined
    const width = Number(thumbnail.width)
    const height = Number(thumbnail.height)
    const numericMediaAspectRatio = width > 0 && height > 0 ? width / height : 4 / 3
    const isBrowserModule = target?.block?.blockType === 'browser'
    const isSquareFrame = frame?.id.startsWith('iphone') === true || frame?.id === 'dc1'
    const cropTallImage = type === 'image' && !frame && numericMediaAspectRatio < 1
    const mediaAspectRatio = width > 0 && height > 0 ? `${width} / ${height}` : '4 / 3'
    const isWebsiteCard = Boolean(thumbnail.imageBorder && thumbnail.padding)
    const aspectRatio = isSquareFrame
      ? '1 / 1'
      : isBrowserModule || isWebsiteCard
      ? '4 / 3'
      : cropTallImage
        ? '1 / 1'
        : frame?.aspectRatio || mediaAspectRatio

    return [{
      id: String(item.id || item.targetId || index),
      href,
      // The project name alone; the module caption stays in the thumbnail's alt text.
      title: String(target.sourceTitle || target.label || 'Work'),
      likeCount,
      aspectRatio,
      thumbnail: {
        type,
        url,
        preview: getMarqueePreview(url),
        alt: String(thumbnail.alt || target.label || target.sourceTitle || ''),
        width: width > 0 ? width : undefined,
        height: height > 0 ? height : undefined,
        sizes: slimResponsiveImageSizes(thumbnail.sizes),
        fit: thumbnail.fit === 'contain' ? 'contain' as const : 'cover' as const,
        padding: typeof thumbnail.padding === 'string' ? thumbnail.padding : undefined,
        backgroundColor: typeof thumbnail.backgroundColor === 'string'
          ? thumbnail.backgroundColor
          : undefined,
        imageBorder: Boolean(thumbnail.imageBorder),
        rounded: Boolean(thumbnail.rounded),
        cropFromTop: cropTallImage,
        browser: isBrowserModule
          ? {
              address: typeof target.block?.address === 'string'
                ? target.block.address
                : undefined,
            }
          : undefined,
        frame,
      },
    }]
  })
}

/** Every liked-work card, already split into the marquee's two rows. */
export async function getLikedWorkRows(): Promise<LikedWorkRows> {
  return splitLikedWorkRows(buildLikedWorkMarqueeItems(await getModuleLikeFeed(null)))
}

/** The start of each row, so the page ships a few cards and the browser fetches the rest. */
export function getInitialLikedWorkRows(rows: LikedWorkRows): LikedWorkRows {
  return [rows[0].slice(0, INITIAL_LIKED_WORK_PER_ROW), rows[1].slice(0, INITIAL_LIKED_WORK_PER_ROW)]
}
