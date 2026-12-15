import type { Metadata } from 'next'
import { WorkingTogetherPage } from '@/components/site-pages/WorkingTogetherPage'
import { PERSONAL_SITE } from '@/lib/sites'

export const metadata: Metadata = {
  title: 'Working together | Gabriel Valdivia',
  description:
    'Two ways to work with Gabriel Valdivia on product design, from early product direction to ongoing design leadership.',
  alternates: { canonical: '/working-together' },
  robots: { index: false, follow: true },
}

export const dynamic = 'force-dynamic'

export default function Page() {
  return <WorkingTogetherPage site={PERSONAL_SITE} />
}
