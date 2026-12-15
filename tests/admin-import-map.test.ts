import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

// Payload renders nothing inside a provider it cannot find in the import map, so one
// missing entry blanks the whole admin. Load the config as a keyless environment would.
for (const key of ['R2_BUCKET', 'R2_ENDPOINT', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY', 'R2_PUBLIC_URL']) {
  delete process.env[key]
}
process.env.PAYLOAD_SECRET ||= 'admin-import-map-test-secret-value'

const uploadHandler = '@payloadcms/storage-s3/client#S3ClientUploadHandler'

test('every admin provider is in the committed import map, with or without R2 credentials', async () => {
  const { default: configPromise } = await import('../src/payload.config')
  const config = await configPromise
  const importMap = await readFile(new URL('../src/app/(payload)/admin/importMap.js', import.meta.url), 'utf8')
  const providers = (config.admin.components?.providers ?? []).map((provider) =>
    typeof provider === 'string' ? provider : provider && provider.path,
  )

  assert.ok(providers.includes(uploadHandler), 'the upload handler stays registered without R2 credentials')
  for (const provider of providers) {
    assert.ok(importMap.includes(`"${provider}":`), `${provider} is missing from the admin import map`)
  }
})
