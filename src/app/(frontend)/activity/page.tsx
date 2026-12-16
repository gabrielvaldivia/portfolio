import type { Metadata } from 'next'
import { ActivityPage } from '@/components/site-pages/ActivityPage'
import { PERSONAL_SITE } from '@/lib/sites'

export const revalidate = 0

export const metadata: Metadata = {
  title: 'Activity - Gabriel Valdivia',
  description: 'Recent chats, highlights, and likes across Gabriel Valdivia’s notes, projects, and media.',
  alternates: { canonical: '/activity' },
}

export default function Page() {
  return <ActivityPage site={PERSONAL_SITE} />
}
