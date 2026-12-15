// Runs before `next build` on Vercel (see vercel.json), so pending Payload
// migrations reach the production database with the deploy that needs them,
// instead of being run by hand. Outside production deploys it does nothing.
// Try it against another database: DATABASE_URI=... MIGRATE_ON_BUILD=1 npm run migrate:deploy
// Started with `node --import tsx`, not `payload run`: that sometimes exits with 0 while the
// config is still loading, before any of this runs.
import { finish } from './lib/require-finish' // Must stay first.
import { createRequire } from 'node:module'
import config from '@payload-config'
import { getPayload, readMigrationFiles } from 'payload'

if (process.env.VERCEL_ENV !== 'production' && process.env.MIGRATE_ON_BUILD !== '1') {
  console.log('Migrations: skipped outside production deploys.')
  finish()
} else {
  process.env.PAYLOAD_MIGRATING = 'true'
  process.env.DISABLE_PAYLOAD_HMR = 'true'
  const payload = await getPayload({ config })
  // Production's payload_migrations keeps a batch -1 "dev" row from an old schema push
  // (push is off now). Payload then asks whether to continue; answering yes, as was done
  // by hand, only runs the pending migrations, each in its own transaction.
  const devMarker = await payload.find({
    collection: 'payload-migrations',
    where: { batch: { equals: -1 } },
    limit: 1,
    depth: 0,
  })
  if (devMarker.docs.length) {
    const prompts = createRequire(import.meta.url)('prompts') as { inject: (answers: unknown[]) => void }
    prompts.inject([true])
  }

  // A failing migration rolls back and exits non-zero, which stops the deploy. Payload exits
  // with 0 when that question goes unanswered; without finish(), that fails the deploy too.
  await payload.db.migrate()

  // Never build code whose migrations did not all run.
  const ran = new Set(
    (await payload.find({ collection: 'payload-migrations', limit: 0, pagination: false, depth: 0 })).docs
      .map((doc) => doc.name),
  )
  const pending = (await readMigrationFiles({ payload })).filter((migration) => !ran.has(migration.name))
  if (pending.length) {
    throw new Error(`Migrations still pending: ${pending.map((migration) => migration.name).join(', ')}`)
  }
  console.log('Migrations: database is up to date.')
  await payload.destroy()
  finish()
}
process.exit(0)
