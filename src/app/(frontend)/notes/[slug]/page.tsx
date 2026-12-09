import { NoteArticle } from '@/components/NoteArticle'
import { RichText } from '@/components/RichText'
import { NoteBook } from '@/components/NoteBook'
import { NoteHighlights } from '@/components/NoteHighlights'
import { NoteMenuNotes } from '@/components/NoteMenuNotes'
import { NoteSubscribePrompt } from '@/components/NoteSubscribePrompt'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { getNoteHighlightText } from '@/lib/noteHighlightAnchors'
import { highlightTextVersion } from '@/lib/noteHighlightStore'
import { getNoteLikeTargetId } from '@/lib/moduleLikes'
import { buildPageMetadata } from '@/lib/pageMetadata'
import { smartQuotes, withSmartPunctuation } from '@/lib/smartPunctuation'
import { lexicalToPlainText } from '@/lib/agentMarkdown'
import { getPublishedNoteBySlug, getPublishedNoteList, getPublishedNoteSlugs, getReadNextNotes } from '@/lib/queries'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { JsonLd } from '@/components/JsonLd'
import {
  absoluteSiteUrl,
  buildSiteStructuredData,
  personReference,
  websiteReference,
} from '@/lib/structuredData'

export const revalidate = 3600
// Notes published after deployment must render without another build.
export const dynamicParams = true

type NotePageProps = {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  try {
    const slugs = await getPublishedNoteSlugs()
    return slugs.map((slug) => ({ slug }))
  } catch {
    return []
  }
}

/** Opening of the note, cut at a word boundary, for notes without an excerpt. */
function summarizeNoteBody(body: unknown, maxLength = 160) {
  const text = lexicalToPlainText(body)
  if (text.length <= maxLength) return text
  const cut = text.slice(0, maxLength - 1)
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), 0) || cut.length).replace(/[\s,.;:!?-]+$/, '')}…`
}

export async function generateMetadata({ params }: NotePageProps): Promise<Metadata> {
  const { slug } = await params
  const note = await getPublishedNoteBySlug(slug)
  if (!note) return {}

  const canonicalPath = `/notes/${encodeURIComponent(note.slug)}`
  const canonical = absoluteSiteUrl(canonicalPath)
  const imageURL = new URL(`${canonical}/og`)
  imageURL.searchParams.set('v', note.updatedAt)
  // Bust immutable/social image caches when the shared design changes too.
  imageURL.searchParams.set('design', 'centered-name-v2')

  const metadata = buildPageMetadata(
    {
      meta: {
        title: note.meta?.title || note.title,
        description: note.meta?.description || note.excerpt || summarizeNoteBody(note.body),
        image: {
          url: imageURL.toString(),
          width: 1200,
          height: 630,
          alt: `${note.title} — Gabriel Valdivia`,
        },
      },
    },
    {
      fallbackTitle: note.title,
      fallbackDescription: note.excerpt || '',
    },
  )

  return {
    ...metadata,
    alternates: {
      canonical: canonicalPath,
      types: { 'text/markdown': `${canonicalPath}/index.md` },
    },
    openGraph: {
      ...metadata.openGraph,
      type: 'article',
      url: canonicalPath,
      authors: ['Gabriel Valdivia'],
      publishedTime: note.publishedAt || note.createdAt,
      modifiedTime: note.updatedAt,
    },
  }
}

export default async function NotePage({ params }: NotePageProps) {
  const { slug } = await params
  const note = await getPublishedNoteBySlug(slug)
  if (!note) notFound()

  const [[nextNote], { docs: notes }] = await Promise.all([
    getReadNextNotes(note.id, note.publishedAt),
    getPublishedNoteList(),
  ])
  const chapters = notes.map(({ slug, title }) => ({ slug, title: smartQuotes(title) }))
  const canonicalPath = `/notes/${encodeURIComponent(note.slug)}`
  const canonical = absoluteSiteUrl(canonicalPath)
  const imageURL = new URL(`${canonical}/og`)
  imageURL.searchParams.set('v', note.updatedAt)
  imageURL.searchParams.set('design', 'centered-name-v2')
  const structuredData = buildSiteStructuredData([{
    '@type': 'Article',
    '@id': `${canonical}#article`,
    url: canonical,
    headline: note.title,
    ...(note.excerpt ? { description: note.excerpt } : {}),
    image: imageURL.toString(),
    datePublished: note.publishedAt || note.createdAt,
    dateModified: note.updatedAt,
    inLanguage: 'en-US',
    author: personReference(),
    publisher: personReference(),
    isPartOf: websiteReference(),
    mainEntityOfPage: { '@id': `${canonical}#webpage` },
  }, {
    '@type': 'WebPage',
    '@id': `${canonical}#webpage`,
    url: canonical,
    name: note.title,
    isPartOf: websiteReference(),
  }])

  return (
    <>
      <JsonLd data={structuredData} />
      <NoteMenuNotes notes={chapters} />
      <NoteArticle
        note={note}
        slug={note.slug}
        book={<NoteBook key={note.id} chapters={chapters} slug={note.slug} />}
        bodyContent={
          <NoteHighlights key={note.id} noteId={String(note.id)} likeTargetId={getNoteLikeTargetId(note.slug)} version={highlightTextVersion(getNoteHighlightText(note.body))}>
            <RichText data={withSmartPunctuation(note.body)} renderLinkedImages />
          </NoteHighlights>
        }
      >
        <NoteSubscribePrompt key={note.id} />

        <nav aria-label="Note navigation" className="note-measure mx-auto mt-16 flex items-center justify-between gap-4">
          <Link
            href="/notes"
            className="inline-flex min-h-11 items-center gap-2 text-body text-text-muted hover:text-text-strong focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-content"
          >
            <ArrowLeft className="size-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            All notes
          </Link>
          {nextNote ? (
            <Link
              href={`/notes/${nextNote.slug}`}
              rel="next"
              aria-label={`Next note: ${nextNote.title}`}
              className="inline-flex min-h-11 items-center gap-2 text-body text-text-muted hover:text-text-strong focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-content"
            >
              Next note
              <ArrowRight className="size-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            </Link>
          ) : null}
        </nav>
      </NoteArticle>
    </>
  )
}
