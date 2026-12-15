import Link from 'next/link'
import { HoverArrow, HoverChevron } from '@/components/Icons'
import { groupByYear, type YearListItem } from '@/lib/yearList'

const linkClassName = 'group block transition-opacity tablet:hover:opacity-60'

/** Titles beside their year. Phones use the layout of Talks and Interviews (EventList); wider screens add a muted description after each title. Links to other sites open in a new tab. */
export function YearList({ items }: { items: YearListItem[] }) {
  return (
    <div className="flex flex-col gap-4 tabular-nums tablet:gap-0 tablet:normal-nums">
      {groupByYear(items).map(({ year, entries }) => (
        <div key={year} className="flex gap-4">
          <div className="w-14 shrink-0 tablet:w-[100px]">
            <h2 className="heading-4 sticky top-5 text-text-muted tablet:py-4 tablet:text-text-body">{year}</h2>
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-4 tablet:gap-0">
            {entries.map((item) => {
              const external = Boolean(item.href && !item.href.startsWith('/'))
              const body = (
                <>
                  <h3 className="heading-4 tablet:inline tablet:pr-4">{item.title}</h3>
                  {item.description && (
                    <p className="text-text-muted hidden tablet:inline">{item.description}</p>
                  )}
                  {/* Out of the flow, so the hidden icon never wraps onto a line of its own. */}
                  {item.href && (external
                    ? <HoverArrow className="absolute ml-1 hidden translate-y-1 text-text-body opacity-0 transition-opacity group-hover:opacity-100 tablet:inline-block" />
                    : <HoverChevron className="absolute ml-2 translate-y-1.5" />)}
                </>
              )
              return (
                <div key={item.id} className="tablet:py-4">
                  {!item.href ? body : external ? (
                    <a href={item.href} target="_blank" rel="noopener noreferrer" className={linkClassName}>{body}</a>
                  ) : (
                    <Link href={item.href} className={linkClassName}>{body}</Link>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}

