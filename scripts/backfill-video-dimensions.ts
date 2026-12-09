// Saves width and height on video media that has none, read from each file's MP4/MOV header.
// Payload measures images only, so older videos fell back to a 4:3 card in the work marquee.
// New uploads get their size from the Media collection's afterChange hook.
// Usage: npx payload run scripts/backfill-video-dimensions.ts            (dry run: lists changes)
//        npx payload run scripts/backfill-video-dimensions.ts -- --write (saves them)
import { getPayload } from 'payload'
import config from '@payload-config'
import { readVideoDimensionsFromUrl } from '../src/lib/videoDimensions'

const write = process.argv.includes('--write')
const payload = await getPayload({ config })

const { docs } = await payload.find({
  collection: 'media',
  where: { mimeType: { like: 'video/' } },
  limit: 0,
  depth: 0,
  pagination: false,
})
const missing = docs.filter((doc) => !doc.width || !doc.height)
console.log(`${docs.length} videos, ${missing.length} without a size${write ? '' : ' (dry run)'}`)

let saved = 0
const failed: string[] = []
for (const doc of missing) {
  const label = `${doc.id} ${doc.filename}`
  try {
    const dimensions = typeof doc.url === 'string' ? await readVideoDimensionsFromUrl(doc.url) : null
    if (!dimensions) {
      failed.push(`${label}: no size in header`)
      continue
    }
    console.log(`${label}: ${dimensions.width}×${dimensions.height}`)
    if (write) {
      await payload.update({
        collection: 'media',
        id: doc.id,
        data: dimensions,
        context: { recordingVideoDimensions: true },
      })
      saved += 1
    }
  } catch (error) {
    failed.push(`${label}: ${error instanceof Error ? error.message : String(error)}`)
  }
}

if (failed.length) console.log(`\nSkipped ${failed.length}:\n${failed.join('\n')}`)
console.log(write ? `\nSaved ${saved}` : '\nRerun with -- --write to save')
process.exit(0)
