/**
 * Pages the site lays out itself. Each is found by its slug, so in the admin the
 * slug is fixed and the editor shows only what that page uses. Any other slug is
 * a custom page built from blocks.
 */
export const BUILT_IN_PAGE_SLUGS = [
  'home', 'about', 'notes', 'playground', 'interviews', 'talks', 'credits',
  'work', 'photos', 'people', 'timeline', 'chat', 'activity', 'changelog',
  'clients', 'working-together', 'pricing', 'engagement-models', 'design-system', 'admin',
] as const

export type BuiltInPageSlug = (typeof BUILT_IN_PAGE_SLUGS)[number]

export function isBuiltInPage(slug: unknown): slug is BuiltInPageSlug {
  return (BUILT_IN_PAGE_SLUGS as readonly unknown[]).includes(slug)
}
