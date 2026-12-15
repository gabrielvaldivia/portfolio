import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { test, type TestContext } from 'node:test'

const root = fileURLToPath(new URL('..', import.meta.url))
const read = (path: string) => readFileSync(join(root, path), 'utf8')
const guard = new URL('../scripts/lib/require-finish.ts', import.meta.url).href
const importGuard = `import { finish } from ${JSON.stringify(guard)}\n`

// Runs a script the way Payload's CLI does: a discarded promise around a dynamic import,
// so Node reports success if that import never settles.
function run(t: TestContext, script: string) {
  const dir = mkdtempSync(join(tmpdir(), 'migrate-on-deploy-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  writeFileSync(join(dir, 'never-loads.mjs'), 'await new Promise(() => {})\n')
  writeFileSync(join(dir, 'script.mjs'), script)
  writeFileSync(join(dir, 'runner.mjs'), "void import('./script.mjs')\n")
  return spawnSync(process.execPath, ['--import', 'tsx', join(dir, 'runner.mjs')], {
    cwd: root, encoding: 'utf8', timeout: 30_000,
  })
}

test('an import that never settles exits with 0 on its own, and fails with the guard', (t) => {
  const script = "import './never-loads.mjs'\nconsole.log('ran')\n"
  const unguarded = run(t, script)
  assert.equal(unguarded.status, 0)
  assert.equal(unguarded.stdout, '')

  const guarded = run(t, importGuard + script)
  assert.equal(guarded.status, 1)
  assert.equal(guarded.stdout, '')
  assert.match(guarded.stderr, /Stopped before finishing/)
})

test('a promise that never settles and an early process.exit(0) both fail', (t) => {
  assert.equal(run(t, `${importGuard}await new Promise(() => {})\nfinish()\n`).status, 1)
  assert.equal(run(t, `${importGuard}process.exit(0)\n`).status, 1)
  assert.equal(run(t, `${importGuard}process.exit()\n`).status, 1)
})

test('finishing allows exit code 0, and failures keep their own code', (t) => {
  const finished = run(t, `${importGuard}finish()\n`)
  assert.equal(finished.status, 0)
  assert.equal(finished.stderr, '')
  assert.equal(run(t, `${importGuard}finish()\nprocess.exit(0)\n`).status, 0)
  assert.equal(run(t, `${importGuard}finish()\nprocess.exit(3)\n`).status, 3)
  assert.equal(run(t, `${importGuard}process.exit(3)\n`).status, 3)
  assert.equal(run(t, `${importGuard}throw new Error('no')\n`).status, 1)
})

// The real command, with an environment that cannot reach a real database.
function migrateDeploy(env: Record<string, string>) {
  const [command, ...args] = JSON.parse(read('package.json')).scripts['migrate:deploy'].split(' ')
  assert.equal(command, 'node')
  return spawnSync(process.execPath, args, {
    cwd: root, encoding: 'utf8', timeout: 60_000,
    env: {
      PATH: process.env.PATH, HOME: process.env.HOME, NODE_ENV: 'test',
      DATABASE_URI: 'postgresql://nobody:nothing@127.0.0.1:1/none', PAYLOAD_SECRET: 'test-only', ...env,
    },
  })
}

test('the deploy command skips outside production and exits with 0', () => {
  for (const env of [{}, { VERCEL_ENV: 'preview' }]) {
    const result = migrateDeploy(env as Record<string, string>)
    assert.equal(result.status, 0, result.stderr)
    assert.match(result.stdout, /Migrations: skipped outside production deploys\./)
  }
})

test('the deploy command fails when the database cannot be reached', () => {
  const result = migrateDeploy({ MIGRATE_ON_BUILD: '1' })
  assert.ok(result.status, `expected a non-zero exit, got ${result.status}`)
  assert.doesNotMatch(result.stdout, /up to date/)
})

test('the build waits for the deploy command, which loads the guard first', () => {
  assert.equal(JSON.parse(read('vercel.json')).buildCommand, 'npm run migrate:deploy && next build')
  const firstImport = read('scripts/migrate-on-deploy.ts').split('\n').find((line) => line.startsWith('import'))
  assert.match(firstImport ?? '', /'\.\/lib\/require-finish'/)
})
