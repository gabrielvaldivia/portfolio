/**
 * Read a video's display size from its MP4/MOV header, so cards can take its shape before it loads.
 * Payload measures images only. Uploads go straight to storage, so this reads the public URL in
 * small byte ranges instead of the whole file.
 */

export type VideoDimensions = { width: number; height: number }

const CONTAINER_BOXES = new Set(['moov', 'trak'])
const HEAD_BYTES = 256 * 1024
const MAX_MOOV_BYTES = 16 * 1024 * 1024

type Box = { type: string; start: number; headerSize: number; size: number }

function readBox(view: DataView, offset: number, end: number): Box | null {
  if (offset + 8 > end) return null
  let size = view.getUint32(offset)
  const type = String.fromCharCode(
    view.getUint8(offset + 4),
    view.getUint8(offset + 5),
    view.getUint8(offset + 6),
    view.getUint8(offset + 7),
  )
  let headerSize = 8
  if (size === 1) {
    if (offset + 16 > end) return null
    size = Number(view.getBigUint64(offset + 8))
    headerSize = 16
  } else if (size === 0) {
    size = end - offset
  }
  if (size < headerSize) return null
  return { type, start: offset, headerSize, size }
}

/** The largest track's size from a tkhd box, swapped when the track is rotated a quarter turn. */
function readTrackHeader(view: DataView, box: Box): VideoDimensions | null {
  const body = box.start + box.headerSize
  const version = view.getUint8(body)
  const matrix = body + 4 + (version === 1 ? 32 : 20) + 8 + 8
  const sizeOffset = matrix + 36
  if (sizeOffset + 8 > box.start + box.size || sizeOffset + 8 > view.byteLength) return null

  const width = Math.round(view.getUint32(sizeOffset) / 65536)
  const height = Math.round(view.getUint32(sizeOffset + 4) / 65536)
  if (!width || !height) return null

  const a = view.getInt32(matrix)
  const b = view.getInt32(matrix + 4)
  const quarterTurn = a === 0 && b !== 0
  return quarterTurn ? { width: height, height: width } : { width, height }
}

function findDimensions(view: DataView, start: number, end: number): VideoDimensions | null {
  let best: VideoDimensions | null = null
  let offset = start
  while (offset < end) {
    const box = readBox(view, offset, end)
    if (!box) break
    const boxEnd = Math.min(box.start + box.size, end)
    const found = box.type === 'tkhd'
      ? readTrackHeader(view, box)
      : CONTAINER_BOXES.has(box.type)
        ? findDimensions(view, box.start + box.headerSize, boxEnd)
        : null
    if (found && (!best || found.width * found.height > best.width * best.height)) best = found
    offset = box.start + box.size
  }
  return best
}

/** Read dimensions from a buffer that holds the file's moov box (or the whole file). */
export function readVideoDimensions(bytes: Uint8Array): VideoDimensions | null {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  return findDimensions(view, 0, bytes.byteLength)
}

async function fetchRange(url: string, start: number, end: number) {
  const response = await fetch(url, { headers: { Range: `bytes=${start}-${end - 1}` } })
  if (!response.ok) throw new Error(`${response.status} fetching ${url}`)
  const bytes = new Uint8Array(await response.arrayBuffer())
  // A server that ignores Range sends the whole file from the start.
  return response.status === 206 ? bytes : bytes.subarray(start, end)
}

/** Walk the top-level boxes by range requests until the moov box, then read it. */
export async function readVideoDimensionsFromUrl(url: string): Promise<VideoDimensions | null> {
  let offset = 0
  for (let attempts = 0; attempts < 32; attempts += 1) {
    const head = await fetchRange(url, offset, offset + HEAD_BYTES)
    if (head.byteLength < 8) return null
    const view = new DataView(head.buffer, head.byteOffset, head.byteLength)
    const box = readBox(view, 0, head.byteLength)
    if (!box) return null
    // A size-0 box runs to the end of the file, which this window can't see.
    if (box.size === head.byteLength && view.getUint32(0) === 0 && box.type !== 'moov') return null

    if (box.type === 'moov') {
      if (box.size > MAX_MOOV_BYTES) return null
      const moov = box.size <= head.byteLength ? head.subarray(0, box.size) : await fetchRange(url, offset, offset + box.size)
      return readVideoDimensions(moov)
    }
    offset += box.size
  }
  return null
}
