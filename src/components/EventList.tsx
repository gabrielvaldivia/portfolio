import { groupByYear, type YearListItem } from '@/lib/yearList'

/** Talks or interviews under their year, which stays in view while its entries scroll, by event or publication. Links open in a new tab. */
export function EventList({ items }: { items: YearListItem[] }) {
  return (
    <div className="note-body-list flex flex-col gap-4 tabular-nums">
      {groupByYear(items).map(({ year, entries }) => (
        <div key={year} className="flex items-start gap-4">
          <h2 className="sticky top-5 w-14 shrink-0 text-text-muted tablet:w-[100px]">{year}</h2>
          <ul className="flex min-w-0 flex-1 list-none flex-col gap-4 p-0">
            {entries.map((item) => (
              <li key={item.id}>
                {item.href ? (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={item.description || undefined}
                    className="text-text-strong underline decoration-transparent decoration-1 underline-offset-[3px] transition-[text-decoration-color] duration-200 hover:decoration-current focus-visible:decoration-current"
                  >
                    {item.title}
                  </a>
                ) : (
                  <span title={item.description || undefined}>{item.title}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}
