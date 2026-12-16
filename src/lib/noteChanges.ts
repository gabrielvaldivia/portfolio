/** What an editor can change in a note. View and like totals change on their own. */
const EDITABLE_FIELDS = ['title', 'body', 'slug', 'publishedAt', 'excerpt', 'coverImage', 'meta']

/** Set by the body editor as the cursor moves through a block, without changing how it reads. */
const EDITOR_STATE_KEYS = new Set(['direction', 'textFormat', 'textStyle'])

/** The same content always gives the same value: empty fields are dropped and keys are sorted. */
function normalize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(normalize)
  if (!value || typeof value !== 'object') return value
  return Object.entries(value)
    .filter(([key]) => !EDITOR_STATE_KEYS.has(key))
    .map(([key, entry]) => [key, normalize(entry)] as const)
    .filter(([, entry]) => entry !== undefined && entry !== null && entry !== '')
    .sort(([a], [b]) => (a < b ? -1 : 1))
}

/** Whether the note in the editor reads differently from the published one. */
export function hasUnpublishedChanges(edited: Record<string, unknown>, published: Record<string, unknown>) {
  const content = (note: Record<string, unknown>) => (
    JSON.stringify(normalize(Object.fromEntries(EDITABLE_FIELDS.map((field) => [field, note[field]]))))
  )
  return content(edited) !== content(published)
}
