# valdivia.works

The Valdivia Works studio site runs from this app, this CMS and this Vercel project, beside gabrielvaldivia.com.

## How a request reaches it

`next.config.ts` rewrites requests on `valdivia.works`, `www.valdivia.works` and (for local work) `valdivia.localhost` to the routes under `src/app/(studio)/valdivia-works`. The prefix never shows in the address bar. API, admin, `_next` and static files are shared and not rewritten; `robots.txt`, `sitemap.xml` and `llms.txt` have studio versions. The rules live in `src/lib/studioRouting.ts` and are tested in `tests/studio-routing.test.ts`.

| On valdivia.works | Source |
| --- | --- |
| Home, About | The `valdivia-works-home` and `valdivia-works-about` globals. While one has no sections, the page shows the gabrielvaldivia.com sections. |
| Work, Playground | Shared with gabrielvaldivia.com. |
| Clients | Shared content, listed only here. gabrielvaldivia.com leaves it out of its menu and sitemap, and `/clients` there redirects to valdivia.works. |
| Working together | The shared global, public with prices on both sites. |
| Notes, Photos, People, Timeline, Chat, Activity, Credits, Design system, Changelog, Admin | A temporary redirect to the same path on gabrielvaldivia.com. |

On gabrielvaldivia.com, `/valdivia-works/...` redirects to valdivia.works, so the studio pages are never served under the personal domain. The valdivia.works footer has no text links.

Shared page bodies live in `src/components/site-pages/` and take a `site` (`src/lib/sites.ts`) for the name, canonical origin and structured data. Client components read the path through `useVisiblePathname`, which drops the internal prefix so prerendered studio pages hydrate cleanly.

## Launching

1. Deploy, then run `npm run migrate` against production. `20261215_120000_add_valdivia_works_global` added one combined global; `20261215_200000_split_valdivia_works_global` splits it into Home, About and Settings (`studio_home*`, `studio_about*` and `studio` tables) and adds their MCP key permission columns. The split stops without changing anything if the combined global's Home or About already held content. Until a migration runs, the studio shows the gabrielvaldivia.com Home and About and logs one line per render, and the new admin entries fail.
2. In Vercel, on this project's Domains, change `valdivia.works` from redirecting to gabrielvaldivia.com to serving the project, and have `www.valdivia.works` redirect to `valdivia.works`.
3. Optional: set `NEXT_PUBLIC_STUDIO_URL` if the canonical address should be something other than `https://valdivia.works`.

## Editing

The admin sidebar groups entries by site. **gabrielvaldivia.com** links its Home and About pages (documents in Pages) and its own collections. **Valdivia Works** has Home and About (the same sections as the gabrielvaldivia.com pages, plus SEO fields), Clients, Working together, and Settings for the site title, description and share image. **Shared** holds Projects, Playground, Navigation, Services and Media. The sidebar is defined in `src/components/admin/DashboardSidebarNav.tsx`. Saving refreshes both sites.

## Local preview

Run `npm run dev` and open `http://valdivia.localhost:3000`. Without a database (`PAYLOAD_SKIP_DATABASE=1`), Home and About preview the public gabrielvaldivia.com content, as gabrielvaldivia.com's local preview does.
