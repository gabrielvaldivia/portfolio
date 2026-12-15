import Link from 'next/link'
import { HoverArrow, HoverChevron } from '@/components/Icons'
import { groupByYear, type YearListItem } from '@/lib/yearList'

const linkClassName = 'group block transition-opacity tablet:hover:opacity-60'

/** Titles under their year, each with a muted description beside it. Links to other sites open in a new tab. */
export function YearList({ items }: { items: YearListItem[] }) {
  return groupByYear(items).map(({ year, entries }) => (
    <div key={year} className="tablet:flex tablet:gap-4">
      <div className="sticky top-0 z-10 bg-background py-7 tablet:relative tablet:top-auto tablet:z-auto tablet:w-[100px] tablet:py-0 shrink-0">
        <h2 className="heading-4 text-text-body tablet:sticky tablet:top-5 tablet:py-4">{year}</h2>
      </div>
      <div className="min-w-0 flex-1">
        {entries.map((item) => {
          const external = Boolean(item.href && !item.href.startsWith('/'))
          const body = (
            <>
              <h3 className="heading-4 tablet:inline tablet:pr-4">{item.title}</h3>
              {item.description && (
                <p className="text-text-muted pt-1 tablet:inline">{item.description}</p>
              )}
              {/* Out of the flow, so the hidden icon never wraps onto a line of its own. */}
              {item.href && (external
                ? <HoverArrow className="absolute ml-1 hidden translate-y-1 text-text-body opacity-0 transition-opacity group-hover:opacity-100 tablet:inline-block" />
                : <HoverChevron className="absolute ml-2 translate-y-1.5" />)}
            </>
          )
          return (
            <div key={item.id} className="py-4">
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
  ))
}

