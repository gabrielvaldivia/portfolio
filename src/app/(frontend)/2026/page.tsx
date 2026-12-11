import type { Metadata } from 'next'
import { WrappedStory } from '@/components/wrapped/WrappedStory'

const title = '2026, a year in review — Gabriel Valdivia'
const description = 'A year of fewer clients and more of my own software, in numbers.'

// Deliberately unlisted: keep this page out of navigation, the sitemap and the
// agent-readable indexes until it is ready to be shared.
export const metadata: Metadata = {
  title,
  description,
  robots: { index: false, follow: false },
  openGraph: { title, description },
  twitter: { title, description },
}

export default function YearInReview2026Page() {
  return <WrappedStory />
}
