import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

// Runs before 20261215_220000, whose Pages update needs this column. Adds a location
// to the About page's talks and interviews, and makes their titles optional: they are
// listed by event.

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE public.pages_blocks_about_talks_section_talks ADD COLUMN location character varying, ALTER COLUMN title DROP NOT NULL;
    ALTER TABLE public.pages_blocks_about_interviews_section_interviews ADD COLUMN location character varying, ALTER COLUMN title DROP NOT NULL;
    ALTER TABLE public.studio_about_blocks_about_talks_section_talks ADD COLUMN location character varying, ALTER COLUMN title DROP NOT NULL;
    ALTER TABLE public.studio_about_blocks_about_interviews_section_interviews ADD COLUMN location character varying, ALTER COLUMN title DROP NOT NULL;
  `)
}

// Titles stay optional, since entries may have been added without one.
export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE public.pages_blocks_about_talks_section_talks DROP COLUMN location;
    ALTER TABLE public.pages_blocks_about_interviews_section_interviews DROP COLUMN location;
    ALTER TABLE public.studio_about_blocks_about_talks_section_talks DROP COLUMN location;
    ALTER TABLE public.studio_about_blocks_about_interviews_section_interviews DROP COLUMN location;
  `)
}
