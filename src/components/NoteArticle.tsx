import type { ReactNode } from 'react'
import { Container } from './Container'
import { NoteDate } from './NoteDate'
import { PayloadImage } from './PayloadImage'
import { RichText } from './RichText'
import { noteReaderFontVariables } from '@/lib/noteReaderFonts'
import { smartQuotes, withSmartPunctuation } from '@/lib/smartPunctuation'

export type NoteArticleData = {
  title?: string | null
  body?: unknown
  createdAt?: string | null
  publishedAt?: string | null
  coverImage?: number | string | {
    url?: string | null
    alt?: string | null
    width?: number | null
    height?: number | null
  } | null
}

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  day: 'numeric', month: 'long', timeZone: 'UTC', year: 'numeric',
})

export function NoteArticle({ note, slug, bodyContent, book, children }: {
  note: NoteArticleData
  slug?: string
  bodyContent?: ReactNode
  book?: ReactNode
  children?: ReactNode
}) {
  const coverImage = typeof note.coverImage === 'object' ? note.coverImage : null
  const date = new Date(note.publishedAt || note.createdAt || '')
  const noteDate = Number.isNaN(date.getTime()) ? null : dateFormatter.format(date)

  return (
    <article className={`note-page pb-20 text-text-strong ${noteReaderFontVariables}`} data-note-slug={slug}>
      <Container className="note-book-scroller">
        <div className="note-book-flow">
          <div className="mx-auto max-w-[760px]">
            <header className="note-page-header flex flex-col gap-4 pb-12 text-center tablet:pt-20 tablet:pb-16 desktop:pt-25 desktop:pb-20">
              <h1 className="note-page-title">{smartQuotes(note.title || 'Untitled note')}</h1>
              {noteDate ? (
                <p className="text-text-muted">
                  <NoteDate key={date.toISOString()} dateTime={date.toISOString()} label={noteDate} />
                </p>
              ) : null}
            </header>
          </div>

          {coverImage?.url ? (
            <figure className="note-cover mb-12 overflow-hidden rounded-[16px] bg-background-alt tablet:mb-16">
              <PayloadImage
                media={coverImage}
                alt={coverImage.alt || ''}
                className="h-auto w-full"
                height={coverImage.height || 900}
                sizes="(max-width: 809px) calc(100vw - 40px), (max-width: 1479px) calc(100vw - 80px), 1400px"
                width={coverImage.width || 1600}
              />
            </figure>
          ) : null}

          <div className="longform-body note-measure mx-auto">
            {bodyContent ?? <RichText data={withSmartPunctuation(note.body)} renderLinkedImages />}
          </div>
        </div>
        {children ? <div className="note-after">{children}</div> : null}
      </Container>
      {book}
    </article>
  )
}
