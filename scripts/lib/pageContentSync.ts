import { ABOUT_BIO_PARAGRAPHS } from '../../src/lib/aboutBio'

const textNode = (text: string) => ({
  type: 'text', text, format: 0, mode: 'normal', style: '', detail: 0, version: 1,
})

export function currentBiography(linkTimeline = false) {
  return {
    root: {
      type: 'root', format: '', indent: 0, direction: 'ltr', version: 1,
      children: ABOUT_BIO_PARAGRAPHS.map((text, index) => {
        const [before, after] = text.split('two decades')
        const children = linkTimeline && index === 0 ? [
          textNode(before),
          {
            type: 'link', version: 3, format: '', indent: 0, direction: 'ltr',
            fields: { linkType: 'custom', url: '/timeline', newTab: false },
            children: [textNode('two decades')],
          },
          textNode(after),
        ] : [textNode(text)]
        return { type: 'paragraph', format: '', indent: 0, direction: 'ltr', version: 1, children }
      }),
    },
  }
}
