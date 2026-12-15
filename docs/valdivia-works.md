# valdivia.works

The Valdivia Works studio site runs from this app, this CMS and this Vercel project, beside gabrielvaldivia.com.

## How a request reaches it

`next.config.ts` rewrites requests on `valdivia.works`, `www.valdivia.works` and (for local work) `valdivia.localhost` to the routes under `src/app/(studio)/valdivia-works`. The prefix never shows in the address bar. API, admin, `_next` and static files are shared and not rewritten; `robots.txt`, `sitemap.xml` and `llms.txt` have studio versions. The rules live in `src/lib/studioRouting.ts` and are tested in `tests/studio-routing.test.ts`.

| On valdivia.works | Source |
| --- | --- |
| Home | The `valdivia-works-home` global: the hero carousel, Info, the contact form and the work marquee, which were gabrielvaldivia.com's Home until `20261215_220000_simplify_personal_home` moved them. Info is the `aboutSection` block: a portrait that stays in view beside a short third-person bio. Below the bio are the logos of Clients that have one, on three cards at a time (four on phones), in a new order on every load and without repeating one until all have shown (`src/lib/clientLogos.ts`), then the Approach block. Without an Info block, Approach is a section of its own. |
| About | A temporary redirect to Home's Info (`/#info`). The page was removed. Its content is still in the `valdivia-works-about` global, which the admin sidebar leaves out, because the chat reads its bio. |
| Work, Playground | Shared with gabrielvaldivia.com. |
| Clients | Shared content, listed only here. gabrielvaldivia.com leaves it out of its menu and sitemap, and `/clients` there redirects to valdivia.works. |
| Working together | The `working-together` global, without prices. Nothing in the header links to it, so people reach it by its link. `/working-together` on gabrielvaldivia.com redirects here, and so do `/engagement-models` and `/pricing` on both sites. |
| Notes, Photos, People, Timeline, Chat, Activity, Credits, Design system, Changelog, Admin | A temporary redirect to the same path on gabrielvaldivia.com. |

On gabrielvaldivia.com, `/valdivia-works/...` redirects to valdivia.works, so the studio pages are never served under the personal domain. The valdivia.works footer has no text links.

valdivia.works has no menu. Its header is the logo (`StudioLogo`) and name, linking Home. The same logo is its favicon and home screen icon (`public/valdivia-works-*`, set in `src/lib/siteLayoutMetadata.ts`), in place of the ones gabrielvaldivia.com takes from the CMS. People reach projects from the carousel and marquee, and Clients from Info. Nothing on Home links to the full list at `/work`. Project pages (`data-project-page`) add a close button, `ProjectClose`, which goes back to the page the project was opened from, or Home when the visit started there.

gabrielvaldivia.com's Home is a round portrait, a short third-person Intro (a block only the Pages collection offers) and the About page's bio, in the column notes are read in, then Email, X/Twitter and LinkedIn (`contactLinks`, from the footer's links), and nothing else. `/about` shows the first three (`PersonalIntro`). Home is centered in the window, with the menu button but no site name or footer; Talks, Interviews, Notes, Playground and the pages under the last two have no footer (`data-no-footer`), Credits has neither the site name nor the footer, and the other pages have all three. The menu lists Home, Valdivia Works (a link to valdivia.works), Notes, Playground, Interviews, Talks and Credits (`orderPersonalNavigationItems`); About, Work, Photos and People keep their pages but are not in it. Notes, Playground, Interviews and Talks slide to a list of their newest entries inside the menu (`getMenuLists`), ending in a link to the whole page, and on a note or project the menu opens on its list. Notes, Playground, Talks and Interviews use the same column (`ReadingColumn`), with titles the size of a note's and entries set like its body text. `/talks` and `/interviews` list the entries in the About page's Talks and Interviews sections by event, one line each, under their year (`EventList`), and valdivia.works redirects both here. The About page's patents and playground sections show only in `/about.md`.

Home used to have Latest Notes, Latest Playground and Latest Talks blocks. The code no longer reads them, but their tables (`pages_blocks_latest_notes`, `pages_blocks_latest_playground` and `pages_blocks_latest_talks`) are still in the database: dropping them during a deploy would break the version still serving. Its Chat Knowledge block stays there for the chat. Two things that used to come from that Home now come from elsewhere:

- The footer's email and social links come from the gabrielvaldivia.com Home's Contact section when it has one, and otherwise from the Valdivia Works Home's (`getFooterSocialLinks`). Both sites share them.
- The About page portraits are set on its Bio block. A Home Info section's portraits are used there only when the Bio has none.

gabrielvaldivia.com's About Bio is a third-person bio, while the Valdivia Works About global keeps the first-person studio pitch that its page used to show. The chat reads both bios.

A floating Contact button stays at the bottom of valdivia.works's Home and Working together pages and opens the contact form over the page. Once the form has scrolled far enough into view the button springs open into it, and scrolling back turns it into the button again. `HomeContact` animates between those two states and never rests in between; the scroll point and the geometry are in `src/lib/contactMorph.ts`. Both copies of the form share one draft.

The Working together global has no prices, billing terms or contact heading. Their columns (`price`, `cadence`, `terms` and `contact_heading` in `working_together`) are still in the database, unread, because dropping them during a deploy would break the version still serving.

Shared page bodies live in `src/components/site-pages/` and take a `site` (`src/lib/sites.ts`) for the name, canonical origin and structured data. Client components read the path through `useVisiblePathname`, which drops the internal prefix so prerendered studio pages hydrate cleanly.

## Launching

1. Production deploys run the pending migrations (see `docs/deployment.md`). `20261215_120000_add_valdivia_works_global` added one combined global; `20261215_200000_split_valdivia_works_global` splits it into Home, About and Settings (`studio_home*`, `studio_about*` and `studio` tables) and adds their MCP key permission columns. The split stops without changing anything if the combined global's Home or About already held content. `20261215_220000_simplify_personal_home` adds the gabrielvaldivia.com Home blocks and the Bio portraits, copies the Home sections except About and Chat Knowledge to Valdivia Works Home, moves the portraits to the About Bio, and leaves gabrielvaldivia.com's Home with the Intro, Latest Notes, Latest Playground and Chat Knowledge. It stops without changing anything if Valdivia Works Home already has sections. It adds tables that every Pages query reads; the code already live ignores them. `20261215_230000_personal_intro_and_about` changes no schema: it copies gabrielvaldivia.com's About sections to Valdivia Works About when that is empty, then replaces the gabrielvaldivia.com About Bio heading and text and the Home Intro with the third-person copy. It replaces text only while it is still the earlier text, so admin edits are kept.
2. In Vercel, on this project's Domains, change `valdivia.works` from redirecting to gabrielvaldivia.com to serving the project, and have `www.valdivia.works` redirect to `valdivia.works`.
3. Optional: set `NEXT_PUBLIC_STUDIO_URL` if the canonical address should be something other than `https://valdivia.works`.

## Editing

The admin sidebar groups entries by site. **gabrielvaldivia.com** links its Home and About pages (documents in Pages) and its own collections. **Valdivia Works** has Home (the hero, Info, Approach, Contact and Work section blocks, plus SEO fields), Clients, Working together, and Settings for the site title, description and share image. **Shared** holds Projects, Playground, Navigation, Services and Media. The sidebar is defined in `src/components/admin/DashboardSidebarNav.tsx`. Saving refreshes both sites.

## Local preview

Run `npm run dev` and open `http://valdivia.localhost:3000`. Without a database (`PAYLOAD_SKIP_DATABASE=1`), Home previews the public gabrielvaldivia.com content, as gabrielvaldivia.com's local preview does.
