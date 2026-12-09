import type { CollectionAfterChangeHook, CollectionConfig } from 'payload'
import { normalizeCloudUploadBuffers } from '../lib/payloadUploadBuffers'
import { protectNoteMedia } from '../lib/protectNoteMedia'
import { readVideoDimensionsFromUrl } from '../lib/videoDimensions'

/** Payload measures images only; save a video's size so cards and frames keep its shape before it loads. */
const recordVideoDimensions: CollectionAfterChangeHook = async ({ doc, req }) => {
  if (req.context?.recordingVideoDimensions) return doc
  if (!String(doc.mimeType || '').startsWith('video/') || (doc.width && doc.height)) return doc
  if (typeof doc.url !== 'string' || !/^https?:\/\//.test(doc.url)) return doc

  try {
    const dimensions = await readVideoDimensionsFromUrl(doc.url)
    if (!dimensions) return doc
    await req.payload.update({
      collection: 'media',
      id: doc.id,
      data: dimensions,
      req,
      context: { recordingVideoDimensions: true },
    })
    return { ...doc, ...dimensions }
  } catch (error) {
    req.payload.logger.warn({ err: error, msg: `Could not read video dimensions for media ${doc.id}` })
    return doc
  }
}

export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    read: () => true,
  },
  hooks: {
    beforeDelete: [protectNoteMedia],
    beforeChange: [
      ({ data }) => {
        if (!data.alt && data.filename) {
          data.alt = data.filename.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' ')
        }
        return data
      },
    ],
    afterChange: [
      ({ doc, req }) => {
        normalizeCloudUploadBuffers(req)
        return doc
      },
      recordVideoDimensions,
    ],
  },
  admin: {
    components: {
      edit: {
        SaveButton: './components/admin/MediaSaveButton#MediaSaveButton',
      },
      views: {
        list: {
          Component: './components/admin/MediaMasonryListView#MediaMasonryListView',
        },
      },
    },
    pagination: { defaultLimit: 100 },
    group: 'Admin',
    useAsTitle: 'alt',
  },
  upload: {
    mimeTypes: ['image/*', 'video/*', 'image/svg+xml'],
    imageSizes: [
      { name: 'thumbnail', width: 300, height: undefined, position: 'centre' },
      { name: 'small', width: 600, height: undefined, position: 'centre' },
      { name: 'medium', width: 900, height: undefined, position: 'centre' },
      { name: 'large', width: 1400, height: undefined, position: 'centre' },
      { name: 'xlarge', width: 1920, height: undefined, position: 'centre' },
      { name: 'og', width: 1200, height: 630, position: 'centre' },
    ],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
    },
  ],
}
