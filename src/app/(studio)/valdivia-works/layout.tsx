// First, as in the other site layouts: the same import order lets them share one stylesheet.
import '../../(frontend)/globals.css'
import { PortfolioLayout } from '@/components/PortfolioLayout'
import { STUDIO_SITE } from '@/lib/sites'

export const revalidate = 3600

export { generateStudioSiteMetadata as generateMetadata } from '@/lib/siteLayoutMetadata'

/** valdivia.works. next.config.ts rewrites its host here, so these paths never show. */
export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return <PortfolioLayout site={STUDIO_SITE}>{children}</PortfolioLayout>
}
