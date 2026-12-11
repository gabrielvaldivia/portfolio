'use client'

import { createContext, useContext } from 'react'

/** Lets a page inside the story restart it from the cover. */
export const StoryContext = createContext<{ restart: () => void }>({ restart: () => {} })

export function useStory() {
  return useContext(StoryContext)
}
