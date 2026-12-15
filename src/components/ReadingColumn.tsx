import type { ReactNode } from 'react'

/** The centered column notes are read in, shared by gabrielvaldivia.com's Home, About, Notes, Playground, Talks and Interviews. */
export function ReadingColumn({ children }: { children: ReactNode }) {
  return (
    <div className="home-page-content home-page-gutters mx-auto w-full">
      <div className="note-measure mx-auto">{children}</div>
    </div>
  )
}
