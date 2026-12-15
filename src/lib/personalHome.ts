import { getAboutPortraits } from './aboutBio'
import { getPageBySlug } from './queries'

const PUBLIC_CMS_API = 'https://www.gabrielvaldivia.com/api'

type PersonalHome = {
  intro?: unknown
  bio?: unknown
  portrait?: unknown
  portraitDark?: unknown
  links?: { platform?: string | null; url?: string | null }[] | null
}

/** Without a local database, preview with the public content. */
async function getPublicHome(): Promise<PersonalHome | null> {
  try {
    const response = await fetch(`${PUBLIC_CMS_API}/pages?where%5Bslug%5D%5Bequals%5D=home&depth=2&limit=1`, { cache: 'no-store' })
    if (!response.ok) throw new Error(`Public CMS request failed with ${response.status}`)
    return (await response.json()).docs?.[0] || null
  } catch (error) {
    console.error('Public Home preview unavailable.', error)
    return null
  }
}

/** The portrait, intro, bio and links on gabrielvaldivia.com's Home. About shows the first three. */
export async function getPersonalHome() {
  const saved = await getPageBySlug('home') as PersonalHome | null
  const home = saved || (process.env.NODE_ENV === 'development' ? await getPublicHome() : null)
  return {
    intro: home?.intro,
    bio: home?.bio,
    links: home?.links || [],
    portraits: getAboutPortraits({ image: home?.portrait, imageDark: home?.portraitDark }),
  }
}
