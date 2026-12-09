export const noteFonts = ['sans', 'serif', 'mono', 'typewriter'] as const
export type NoteFont = typeof noteFonts[number]
export type NoteReaderSettings = { font: NoteFont; size: number; layout: 'scroll' | 'book' }

/** Percent of the default note text size. */
export const noteSizeRange = { min: 80, max: 160, step: 5 }
export const defaultNoteReader: NoteReaderSettings = { font: 'sans', size: 100, layout: 'scroll' }
export const noteReaderStorageKey = 'gv-note-reader-v1'

export function parseNoteReader(value: string | null): NoteReaderSettings {
  try {
    const parsed = value ? JSON.parse(value) : null
    return {
      font: noteFonts.includes(parsed?.font) ? parsed.font : defaultNoteReader.font,
      size: typeof parsed?.size === 'number' && parsed.size >= noteSizeRange.min && parsed.size <= noteSizeRange.max
        ? parsed.size : defaultNoteReader.size,
      layout: parsed?.layout === 'book' ? 'book' : 'scroll',
    }
  } catch {
    return defaultNoteReader
  }
}

/** Note styles read these from the root element, so they apply before the note renders. */
export function applyNoteReader(root: HTMLElement, { font, size, layout }: NoteReaderSettings) {
  root.dataset.noteFont = font
  root.dataset.noteLayout = layout
  root.style.setProperty('--note-scale', String(size / 100))
}

// Runs in the document head so saved settings never flash the default layout.
// Keep it dependency-free: it is serialized into the page as text.
export const noteReaderScript = `(function(){try{var s=JSON.parse(localStorage.getItem(${JSON.stringify(noteReaderStorageKey)}));if(!s)return;var r=document.documentElement;if(${JSON.stringify(noteFonts)}.indexOf(s.font)>=0)r.dataset.noteFont=s.font;if(s.layout==='book')r.dataset.noteLayout='book';if(typeof s.size==='number'&&s.size>=${noteSizeRange.min}&&s.size<=${noteSizeRange.max})r.style.setProperty('--note-scale',String(s.size/100))}catch(e){}})()`

/** Pages are measured from the column geometry rather than counted elements. */
export function getBookPages({ contentRight, spreadWidth, gap, columns }: { contentRight: number; spreadWidth: number; gap: number; columns: number }) {
  const step = spreadWidth + gap
  const pages = Math.max(1, Math.floor((contentRight - 1) / (step / columns)) + 1)
  return { step, pages, spreads: Math.ceil(pages / columns) }
}

export type NoteChapter = { slug: string; title: string }

export function getAdjacentChapters(chapters: NoteChapter[], slug: string) {
  const index = chapters.findIndex((chapter) => chapter.slug === slug)
  return {
    previous: index > 0 ? chapters[index - 1] : null,
    next: index >= 0 ? chapters[index + 1] || null : null,
  }
}
