import type { Metadata } from 'next'
import { WorkingTogetherPage } from '@/components/site-pages/WorkingTogetherPage'

export const metadata: Metadata = {
  title: 'Working together | Gabriel Valdivia',
  description:
    'Two ways to work with Gabriel Valdivia on product design, from early product direction to ongoing design leadership.',
  alternates: { canonical: '/working-together' },
  robots: { index: false, follow: true },
}

export const revalidate = 3600

export default function Page() {
  return <WorkingTogetherPage />
}
