import { sql } from '@payloadcms/db-postgres'

/**
 * What Activity shows on valdivia.works: likes on the work. Notes and their
 * highlights, photos, Playground and chats belong to gabrielvaldivia.com.
 * Matches the ids getModuleLikeTargetId gives project modules.
 */
export const studioActivityFilter = sql`"event_type" = 'like' AND "target_id" LIKE 'project:%'`
