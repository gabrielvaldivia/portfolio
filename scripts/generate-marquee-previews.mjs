/**
 * Makes the small copies the homepage marquee shows instead of full-size media: a WebP of each
 * image, and a short clip and a still of each video. Only new work is processed.
 *
 *   npm run marquee:previews                      make what is missing
 *   npm run marquee:previews -- --upload          and upload it, then update the manifest
 *
 * Needs ffmpeg. Uploading needs the R2 variables from .env.
 */
import { createHash } from 'node:crypto'
import { execFile } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile, stat } from 'node:fs/promises'
import path from 'node:path'
import { promisify } from 'node:util'
import sharp from 'sharp'

const run = promisify(execFile)
const FEED = process.env.MARQUEE_FEED_URL || 'https://valdivia.works/api/liked-work'
const OUT = path.resolve(process.env.MARQUEE_OUT || 'node_modules/.cache/marquee')
const MANIFEST = path.resolve('src/data/marquee-previews.json')
const PREFIX = 'marquee'
/** Twice the width of a 4:3 card, for high-density screens. */
const IMAGE_WIDTH = 960
const VIDEO_WIDTH = 720
const VIDEO_SECONDS = 12
const env = (name) => (process.env[name] || '').replace(/\\n/g, '').trim()
const upload = process.argv.includes('--upload')

const manifest = existsSync(MANIFEST) ? JSON.parse(await readFile(MANIFEST, 'utf8')) : {}
const response = await fetch(FEED)
if (!response.ok) throw new Error(`${FEED} returned ${response.status}`)
const { rows } = await response.json()
const media = new Map(rows.flat().flatMap(({ thumbnail }) => [
  [thumbnail.url, thumbnail.type],
  ...(thumbnail.frame?.url ? [[thumbnail.frame.url, 'image']] : []),
]))
await mkdir(OUT, { recursive: true })

const keyOf = (url) => createHash('sha256').update(url).digest('hex').slice(0, 16)

async function toWebp(input, file) {
  const image = sharp(input, { limitInputPixels: false }).rotate()
  const { width, height } = await image.metadata()
  const scaledHeight = Math.round(height * Math.min(1, IMAGE_WIDTH / width))
  await image
    // Cards show the top of tall screenshots, never more than a phone screen's worth.
    .resize({ width: IMAGE_WIDTH, height: Math.min(scaledHeight, Math.round(Math.min(width, IMAGE_WIDTH) * 2.3)), fit: 'cover', position: 'top', withoutEnlargement: true })
    .webp({ quality: 78 })
    .toFile(file)
}

async function makePreviews(url, type) {
  const key = keyOf(url)
  const image = path.join(OUT, `${key}.webp`)
  const video = path.join(OUT, `${key}.mp4`)
  const source = encodeURI(decodeURI(url))
  if (type === 'image') {
    if (/\.svg($|\?)/i.test(url)) return
    if (!existsSync(image)) {
      const file = await fetch(source)
      if (!file.ok) throw new Error(`${file.status}`)
      await toWebp(Buffer.from(await file.arrayBuffer()), image)
    }
    return { image: `${key}.webp` }
  }
  if (!existsSync(video)) {
    await run('ffmpeg', ['-loglevel', 'error', '-y', '-t', String(VIDEO_SECONDS), '-i', source, '-an',
      '-vf', `scale='trunc(min(${VIDEO_WIDTH},iw)/2)*2':-2:flags=lanczos,format=yuv420p`,
      '-fpsmax', '30', '-c:v', 'libx264', '-preset', 'slow', '-crf', '28', '-movflags', '+faststart', '-threads', '3', video], { timeout: 280000 })
  }
  if (!existsSync(image)) {
    const { stdout } = await run('ffmpeg', ['-loglevel', 'error', '-i', video, '-frames:v', '1', '-f', 'image2pipe', '-c:v', 'png', '-'], { encoding: 'buffer', maxBuffer: 64 * 1024 * 1024 })
    await toWebp(stdout, image)
  }
  return { image: `${key}.webp`, video: `${key}.mp4` }
}

const queue = [...media].filter(([url]) => !manifest[url])
const made = {}
await Promise.all(Array.from({ length: 5 }, async () => {
  for (let next = queue.shift(); next; next = queue.shift()) {
    try {
      const entry = await makePreviews(...next)
      if (entry) made[next[0]] = entry
    } catch (error) {
      console.warn(`Skipped ${next[0]}: ${String(error.message).slice(0, 300)}`)
    }
  }
}))

let bytes = 0
for (const entry of Object.values(made)) for (const file of Object.values(entry)) bytes += (await stat(path.join(OUT, file))).size
console.log(`${Object.keys(made).length} new of ${media.size}, ${(bytes / 1e6).toFixed(1)} MB`)

if (upload && Object.keys(made).length) {
  const { PutObjectCommand, S3Client } = await import('@aws-sdk/client-s3')
  const client = new S3Client({
    region: 'auto',
    endpoint: env('R2_ENDPOINT'),
    credentials: { accessKeyId: env('R2_ACCESS_KEY_ID'), secretAccessKey: env('R2_SECRET_ACCESS_KEY') },
  })
  for (const file of Object.values(made).flatMap((entry) => Object.values(entry))) {
    await client.send(new PutObjectCommand({
      Bucket: env('R2_BUCKET'),
      Key: `${PREFIX}/${file}`,
      Body: await readFile(path.join(OUT, file)),
      ContentType: file.endsWith('.webp') ? 'image/webp' : 'video/mp4',
      // The name comes from the original's address, which never gets different contents.
      CacheControl: 'public, max-age=31536000, immutable',
    }))
  }
  const sorted = Object.fromEntries(Object.entries({ ...manifest, ...made }).sort(([a], [b]) => a.localeCompare(b)))
  await writeFile(MANIFEST, `${JSON.stringify(sorted, null, 1)}\n`)
  console.log('Uploaded, and updated src/data/marquee-previews.json')
}
