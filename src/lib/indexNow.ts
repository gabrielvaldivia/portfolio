import { getPagePath } from './pageOrdering'
import { SITE_ORIGIN } from './siteMetadata'
import { isStudioOnlyPath } from './studioRouting'

/**
 * IndexNow tells Bing (and Yandex, Seznam, Naver) about changed pages right away.
 * The key is public by design: search engines confirm it against /{key}.txt.
 */
export const INDEXNOW_KEY = 'b8e39effaa3c66494efb9dba66d6010e'
const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow'

type PublicDoc = {
  slug?: unknown
  _status?: unknown
  status?: unknown
  hide?: unknown
}

/** Public paths a saved document appears at, or none while it is unpublished or hidden. */
export function indexNowPaths(collection: string, doc: PublicDoc): string[] {
  const slug = typeof doc.slug === 'string' && doc.slug ? encodeURIComponent(doc.slug) : null
  if (!slug) return []

  switch (collection) {
    case 'notes':
      return doc._status === 'published' ? [`/notes/${slug}`, '/notes'] : []
    case 'pages': {
      const path = doc.status === 'published' ? getPagePath(doc.slug as string) : null
      // Chat is kept out of search engines, and valdivia.works serves its own sections.
      return path && path !== '/chat' && !isStudioOnlyPath(path) ? [path] : []
    }
    case 'projects':
      return doc.hide === true ? [] : [`/work/${slug}`, '/work']
    case 'side-projects':
      return [`/playground/${slug}`, '/playground']
    case 'photos':
      return [`/photos/${slug}`]
    default:
      return []
  }
}

export function buildIndexNowSubmission(paths: string[], origin = SITE_ORIGIN) {
  const base = origin.replace(/\/$/, '')
  return {
    host: new URL(base).host,
    key: INDEXNOW_KEY,
    keyLocation: `${base}/${INDEXNOW_KEY}.txt`,
    urlList: [...new Set(paths)].map((path) => new URL(path, `${base}/`).toString()),
  }
}

/** Submit after the response, in production only, without ever failing the CMS save. */
export async function notifyIndexNow(paths: string[]) {
  if (!paths.length || process.env.VERCEL_ENV !== 'production') return

  try {
    const { after } = await import('next/server')
    after(async () => {
      const response = await fetch(INDEXNOW_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify(buildIndexNowSubmission(paths)),
      })
      // 200 and 202 both mean accepted; anything else is worth a log line, not a retry.
      if (!response.ok) console.warn(`IndexNow rejected ${paths.length} URLs with ${response.status}`)
    })
  } catch (error) {
    // CLI scripts and migrations run outside a request; the sitemap still covers them.
    if (error instanceof Error && error.message.includes('outside a request scope')) return
    console.warn('IndexNow submission skipped.', error)
  }
}
