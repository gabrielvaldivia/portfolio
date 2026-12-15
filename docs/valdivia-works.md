# valdivia.works

The Valdivia Works studio site runs from this app, this CMS and this Vercel project, beside gabrielvaldivia.com.

## How a request reaches it

`next.config.ts` rewrites requests on `valdivia.works`, `www.valdivia.works` and (for local work) `valdivia.localhost` to the routes under `src/app/(studio)/valdivia-works`. The prefix never shows in the address bar. API, admin, `_next` and static files are shared and not rewritten; `robots.txt`, `sitemap.xml` and `llms.txt` have studio versions. The rules live in `src/lib/studioRouting.ts` and are tested in `tests/studio-routing.test.ts`.

| On valdivia.works | Source |
| --- | --- |
| Home, About | The **Valdivia Works** global in the CMS. Empty sections fall back to the gabrielvaldivia.com Home and About. |
| Work, Playground | Shared with gabrielvaldivia.com. |
| Clients | Shared content, listed only here. gabrielvaldivia.com leaves it out of its menu and sitemap, and `/clients` there redirects to valdivia.works. |
| Working together | The shared global, public with prices on both sites. |
| Notes, Photos, People, Timeline, Chat, Activity, Credits, Design system, Changelog, Admin | A temporary redirect to the same path on gabrielvaldivia.com. |

On gabrielvaldivia.com, `/valdivia-works/...` redirects to valdivia.works, so the studio pages are never served under the personal domain. The valdivia.works footer has no text links.

Shared page bodies live in `src/components/site-pages/` and take a `site` (`src/lib/sites.ts`) for the name, canonical origin and structured data. Client components read the path through `useVisiblePathname`, which drops the internal prefix so prerendered studio pages hydrate cleanly.

## Launching

1. Deploy, then run `npm run migrate` against production. The `20261215_120000_add_valdivia_works_global` migration adds the `studio*` tables and the global's MCP key permission columns. Until it runs, the studio shows the gabrielvaldivia.com Home and About and logs one line per render, and the global's admin page fails.
2. In Vercel, on this project's Domains, change `valdivia.works` from redirecting to gabrielvaldivia.com to serving the project, and have `www.valdivia.works` redirect to `valdivia.works`.
3. Optional: set `NEXT_PUBLIC_STUDIO_URL` if the canonical address should be something other than `https://valdivia.works`.

## Editing

In the admin, **Valdivia Works** (under Site) has Home and About tabs with the same sections as the gabrielvaldivia.com pages, plus SEO fields and a Site tab for the title, description and share image. Saving refreshes both sites.

## Local preview

Run `npm run dev` and open `http://valdivia.localhost:3000`. Without a database (`PAYLOAD_SKIP_DATABASE=1`), Home and About preview the public gabrielvaldivia.com content, as gabrielvaldivia.com's local preview does.
