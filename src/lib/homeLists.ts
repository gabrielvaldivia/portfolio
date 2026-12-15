/** How many entries the gabrielvaldivia.com Home shows from Notes and Playground. */
export const HOME_LIST_LIMIT = 3

export type HomeListItem = {
  id: string
  title: string
  href: string | null
  description?: string | null
  meta?: string | null
}

const noteDateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})

type NoteListEntry = {
  id: string | number
  title: string
  slug: string
  publishedAt?: string | null
  createdAt?: string | null
}

type PlaygroundEntry = {
  id: string | number
  title: string
  slug?: string | null
  description?: string | null
  year?: string | number | null
}

function formatNoteDate(value?: string | null) {
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : noteDateFormatter.format(date)
}

/** Notes arrive newest first, as on the Notes page. */
export function latestNoteItems(notes: NoteListEntry[], limit = HOME_LIST_LIMIT): HomeListItem[] {
  return notes.slice(0, limit).map((note) => ({
    id: String(note.id),
    title: note.title,
    href: `/notes/${note.slug}`,
    meta: formatNoteDate(note.publishedAt || note.createdAt),
  }))
}

function playgroundYear(project: PlaygroundEntry) {
  const year = project.year == null ? '' : String(project.year).trim()
  return year || null
}

/** The first projects on the Playground page: newest year first, then the CMS order within a year. */
export function latestPlaygroundItems(projects: PlaygroundEntry[], limit = HOME_LIST_LIMIT): HomeListItem[] {
  return projects
    .map((project, index) => ({ project, index, year: playgroundYear(project) }))
    .sort((a, b) => {
      if (a.year !== b.year) {
        if (!a.year) return 1
        if (!b.year) return -1
        return b.year.localeCompare(a.year)
      }
      return a.index - b.index
    })
    .slice(0, limit)
    .map(({ project, year }) => ({
      id: String(project.id),
      title: project.title,
      href: project.slug ? `/playground/${project.slug}` : null,
      description: project.description || null,
      meta: year,
    }))
}
