const THREADS_URL = 'https://www.threads.com/@gabrielvaldivia'

export function normalizeSocialLink<T extends { platform?: string | null; url?: string | null }>(link: T) {
  const platform = link.platform?.toLowerCase().replace(/[^a-z]/g, '')

  if (platform === 'instagram' || platform === 'threads') {
    return { ...link, platform: 'Threads', url: THREADS_URL }
  }

  return link
}

const CONTACT_LINKS = [
  { label: 'Email', platforms: ['email', 'mail'] },
  { label: 'X/Twitter', platforms: ['twitter', 'x'] },
  { label: 'LinkedIn', platforms: ['linkedin'] },
]

/** The ways to reach Gabriel that Home spells out, in this order, from the footer's links. */
export function contactLinks(links: { platform?: string | null; url?: string | null }[]) {
  return CONTACT_LINKS.flatMap(({ label, platforms }) => {
    const url = links.find((link) => platforms.includes(link.platform?.toLowerCase() || ''))?.url?.trim()
    if (!url) return []
    const email = label === 'Email'
    return [{ label, href: email && !/^mailto:/i.test(url) ? `mailto:${url}` : url, external: !email }]
  })
}
