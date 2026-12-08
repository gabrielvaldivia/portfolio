import { Inter } from 'next/font/google'

// The optical size axis covers both text and display cuts, so headings need no
// separate Inter Display file.
const inter = Inter({
  axes: ['opsz'],
  display: 'swap',
  subsets: ['latin'],
  variable: '--font-inter',
})

// Italics are rare outside notes, so load them on demand instead of preloading
// them on every page. Both faces register under the same "Inter" family name,
// so italic text picks this one up without its own font stack.
const interItalic = Inter({
  axes: ['opsz'],
  display: 'swap',
  preload: false,
  style: 'italic',
  subsets: ['latin'],
  variable: '--font-inter-italic',
})

export const fontVariables = `${inter.variable} ${interItalic.variable}`
