import { NextResponse } from 'next/server'
import { getLikedWorkRows } from '@/lib/likedWorkMarquee'

export const runtime = 'nodejs'
// Cached like the homepage: refreshed hourly and whenever CMS edits refresh every page.
// Errors throw so a failed refresh keeps serving the last good copy instead of caching a failure.
export const revalidate = 3600

/** Every homepage marquee card; the page HTML ships only the first few of each row. */
export async function GET() {
  return NextResponse.json({ rows: await getLikedWorkRows() })
}
