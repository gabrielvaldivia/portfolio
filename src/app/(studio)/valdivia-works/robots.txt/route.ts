import { STUDIO_SITE } from '@/lib/sites'

export const revalidate = 3600

/** valdivia.works's robots.txt; the root robots.ts answers for gabrielvaldivia.com. */
export function GET() {
  const body = [
    'User-Agent: *',
    'Allow: /',
    'Disallow: /api/',
    '',
    `Host: ${STUDIO_SITE.origin}`,
    `Sitemap: ${STUDIO_SITE.origin}/sitemap.xml`,
    '',
  ].join('\n')
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
