'use client'

import { Link, useConfig, useListQuery, useStepNav } from '@payloadcms/ui'
import { formatAdminURL } from 'payload/shared'
import { useEffect, useMemo, type ReactNode } from 'react'

import { getAdminNavigation, type AdminNavigationItem, type AdminNavigationPage } from '@/lib/adminNavigation'

type NavPagesListViewProps = {
  BeforeList?: ReactNode
  BeforeListTable?: ReactNode
}

/**
 * Every page of both sites, with gabrielvaldivia.com's menu first, in the order
 * visitors see. The menu comes from the site's own code, so the two always match.
 */
export function NavPagesListView({ BeforeList, BeforeListTable }: NavPagesListViewProps) {
  const {
    config: {
      routes: { admin: adminRoute },
    },
  } = useConfig()
  const { data } = useListQuery()
  const { setStepNav } = useStepNav()
  const groups = useMemo(
    () => getAdminNavigation(((data?.docs || []) as AdminNavigationPage[]).filter(Boolean)),
    [data?.docs],
  )

  useEffect(() => {
    setStepNav([{ label: 'Navigation' }])
  }, [setStepNav])

  const row = (item: AdminNavigationItem) => (
    <>
      <span className="nav-pages-list-view__label">{item.label}</span>
      <span className="nav-pages-list-view__path">{item.note ? `${item.path} · ${item.note}` : item.path}</span>
    </>
  )

  return (
    <div className="collection-list collection-list--nav-pages">
      {BeforeList}
      <main className="nav-pages-list-view">
        {BeforeListTable}
        {groups.map((group) => (
          <section className="nav-pages-list-view__group" key={group.title} aria-label={group.title}>
            <h2 className="nav-pages-list-view__heading">{group.title}</h2>
            {group.description ? <p className="nav-pages-list-view__description">{group.description}</p> : null}
            <ul className="nav-pages-list-view__list">
              {group.items.map((item) => (
                <li className="nav-pages-list-view__item nav-pages-list-view__item--fixed" key={`${item.label}-${item.path}`}>
                  {item.admin ? (
                    <Link
                      aria-label={`Edit ${item.label}`}
                      className="nav-pages-list-view__link"
                      href={formatAdminURL({ adminRoute, path: item.admin })}
                      prefetch={false}
                    >
                      {row(item)}
                      <span className="nav-pages-list-view__chevron" aria-hidden="true" />
                    </Link>
                  ) : (
                    <div className="nav-pages-list-view__link nav-pages-list-view__link--static">{row(item)}</div>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </main>
    </div>
  )
}
