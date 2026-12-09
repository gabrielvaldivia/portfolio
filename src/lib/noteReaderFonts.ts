import { Courier_Prime, JetBrains_Mono, Source_Serif_4 } from 'next/font/google'

// Optional reading fonts. None are preloaded: browsers fetch a file only once a
// reader picks that font or opens the settings that preview it.
const serif = Source_Serif_4({
  axes: ['opsz'],
  display: 'swap',
  preload: false,
  style: ['normal', 'italic'],
  subsets: ['latin'],
  variable: '--font-note-serif',
})

const mono = JetBrains_Mono({
  display: 'swap',
  preload: false,
  style: ['normal', 'italic'],
  subsets: ['latin'],
  variable: '--font-note-mono',
})

const typewriter = Courier_Prime({
  display: 'swap',
  preload: false,
  style: ['normal', 'italic'],
  subsets: ['latin'],
  variable: '--font-note-typewriter',
  weight: ['400', '700'],
})

export const noteReaderFontVariables = `${serif.variable} ${mono.variable} ${typewriter.variable}`
