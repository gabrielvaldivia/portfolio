import type { EventListItem } from '@/lib/yearList'

/** One line per talk or interview: its year, the event or publication, and where it was. Links open in a new tab. */
export function EventList({ items }: { items: EventListItem[] }) {
  return (
    <ul className="note-body-list flex list-none flex-col gap-4 p-0">
      {items.map((item) => (
        <li key={item.id} className="flex items-baseline gap-4">
          <span className="w-14 shrink-0 text-text-muted tabular-nums tablet:w-[100px]">{item.year}</span>
          {item.href ? (
            <span className="min-w-0 flex-1">
              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                title={item.description || undefined}
                className="text-text-strong underline decoration-transparent decoration-1 underline-offset-[3px] transition-[text-decoration-color] duration-200 hover:decoration-current focus-visible:decoration-current"
              >
                {item.title}
              </a>
            </span>
          ) : (
            <span title={item.description || undefined} className="min-w-0 flex-1">{item.title}</span>
          )}
          {item.location && <span className="hidden shrink-0 text-right text-text-muted uppercase tablet:block">{item.location}</span>}
        </li>
      ))}
    </ul>
  )
}
