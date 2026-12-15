/** How many entries the gabrielvaldivia.com Home shows from Notes and Playground. */
export const HOME_LIST_LIMIT = 3

export type HomeListItem = {
  id: string
  title: string
  href: string | null
  description?: string | null
}

type NoteListEntry = {
  id: string | number
  title: string
  slug: string
}

type PlaygroundEntry = {
  id: string | number
  title: string
  slug?: string | null
  description?: string | null
  year?: string | number | null
}

/** Notes arrive newest first, as on the Notes page. */
export function latestNoteItems(notes: NoteListEntry[], limit = HOME_LIST_LIMIT): HomeListItem[] {
  return notes.slice(0, limit).map((note) => ({
    id: String(note.id),
    title: note.title,
    href: `/notes/${note.slug}`,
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
    .map(({ project }) => ({
      id: String(project.id),
      title: project.title,
      href: project.slug ? `/playground/${project.slug}` : null,
      description: project.description || null,
    }))
}
