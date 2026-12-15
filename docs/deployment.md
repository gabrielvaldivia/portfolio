# Keeping deployments inexpensive

Push a completed, locally verified change to `master` once. Vercel's Git integration deploys it automatically; a separate CLI production deployment would pay for another build. Preview builds are disabled in `vercel.json`. CMS content edits refresh affected pages without a new deployment.

Production builds first run `npm run migrate:deploy` (`scripts/migrate-on-deploy.ts`), which applies pending Payload migrations to the production database; there is no manual migration step. A failing migration rolls back and stops the deploy, leaving the live site as it was. So does a run that ends before the script says it finished, even with exit code 0 (`scripts/lib/require-finish.ts`). Migrations run before the new code is live, so each must keep working with the code already deployed. A migration that saves documents through Payload uses the config of the code being deployed, so every table that config reads must exist by then: order table-creating migrations first.

Keep starting that script with `node --import tsx`, not `payload run`. Payload's runner sometimes exits with 0 and no output while the config is still loading: `lexical` awaits an import at the top level, and under Payload's loader the modules waiting on it occasionally never resume. Other `payload` commands share that runner, so check that they printed their result. Unlike them, `migrate:deploy` does not read `.env` files; set `DATABASE_URI` and `PAYLOAD_SECRET` yourself to run it locally, with `MIGRATE_ON_BUILD=1`.

Builds run without Turbopack's saved cache (`turbopackFileSystemCacheForBuild: false` in `next.config.ts`). On 2026-12-14 that cache, which Vercel restores between builds, returned the previous `globals.css` and a deploy shipped new pages with old styles. Before turning it back on, change `globals.css`, build twice with the cache kept, and check that the stylesheets in `.next/static` have the change.

The ignored build step skips changes limited to `docs/`, `tests/`, `.github/`, `AGENTS.md`, `README.md`, and `LICENSE`. It compares against `VERCEL_GIT_PREVIOUS_SHA`, the last successful deployment for this project and branch, so a documentation commit cannot hide an earlier undeployed site change.

Source, public assets, scripts, dependencies, configuration, and unknown paths always build. Missing metadata, unavailable or unrelated Git history, and redeploying the same commit also build. If Git history is too shallow to verify the comparison, the safeguard allows the build.

Verify changes to this safeguard with `node --import tsx --test tests/vercel-build-ignore.test.ts`, and changes to the migration step with `node --import tsx --test tests/migrate-on-deploy.test.ts`.

References: [Vercel ignored builds](https://vercel.com/kb/guide/how-do-i-use-the-ignored-build-step-field-on-vercel), [previous deployment SHA](https://vercel.com/docs/environment-variables/system-environment-variables#vercel_git_previous_sha).
