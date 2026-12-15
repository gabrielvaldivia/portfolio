'use client'

import { useRowLabel } from '@payloadcms/ui'

type Row = { platform?: string; question?: string; event?: string; year?: string; title?: string }

/** Names an entry on a page by what the site shows for it: a link's platform, a question, a talk's event and year, or a patent. */
export function PageRowLabel() {
  const { data, rowNumber } = useRowLabel<Row>()
  const platform = data?.platform === 'Twitter' ? 'X / Twitter' : data?.platform
  const label = platform || data?.question || [data?.event, data?.year].filter(Boolean).join(', ') || data?.title

  return <span>{label || `Entry ${(rowNumber ?? 0) + 1}`}</span>
}
