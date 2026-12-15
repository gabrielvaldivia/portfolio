const THREADS_URL = 'https://www.threads.com/@gabrielvaldivia'

export function normalizeSocialLink<T extends { platform?: string | null; url?: string | null }>(link: T) {
  const platform = link.platform?.toLowerCase().replace(/[^a-z]/g, '')

  if (platform === 'instagram' || platform === 'threads') {
    return { ...link, platform: 'Threads', url: THREADS_URL }
  }

  return link
}

const SOCIAL_LINK_LABELS: Record<string, string> = {
  email: 'Email',
  mail: 'Email',
  twitter: 'X',
  x: 'X',
  linkedin: 'LinkedIn',
  substack: 'Substack',
  threads: 'Threads',
}

/** Text links for a list of contact links: a readable label and a usable address. */
export function socialTextLinks(links: { platform?: string | null; url?: string | null }[]) {
  return links.flatMap((link) => {
    const normalized = normalizeSocialLink(link)
    const key = normalized.platform?.toLowerCase().replace(/[^a-z]/g, '') || ''
    const url = normalized.url?.trim()
    if (!key || !url) return []
    const email = key === 'email' || key === 'mail'
    return [{
      label: SOCIAL_LINK_LABELS[key] || normalized.platform || '',
      href: email && !/^mailto:/i.test(url) ? `mailto:${url}` : url,
      external: !email,
    }]
  })
}
