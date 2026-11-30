import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "working_together" (
      "id" serial PRIMARY KEY,
      "title" varchar NOT NULL DEFAULT 'Working together',
      "introduction" varchar NOT NULL DEFAULT 'Two engagement models, each shaped for a different kind of 0–1 challenge. The details below outline how each engagement is structured.',
      "contact_heading" varchar NOT NULL DEFAULT 'Building something new? Let''s talk.',
      "design_partner_name" varchar NOT NULL DEFAULT 'Design Partner',
      "design_partner_price" varchar NOT NULL DEFAULT '$10,000',
      "design_partner_cadence" varchar NOT NULL DEFAULT '/ week',
      "design_partner_availability" varchar NOT NULL DEFAULT '1 available',
      "design_partner_summary" varchar NOT NULL DEFAULT 'Work directly with me as a creative partner to shape your product, brand, and user experience, with close collaboration from day one.',
      "design_partner_description" varchar NOT NULL DEFAULT 'I become a thought partner to the founders, bringing years of 0–1 product experience into shaping the product, its brand, and its user experience. Best for early-stage teams facing consequential decisions who want a close, ongoing creative partnership.',
      "design_partner_terms" varchar NOT NULL DEFAULT 'Billed every two weeks. Cash/equity negotiable.',
      "designer_in_residence_name" varchar NOT NULL DEFAULT 'Designer in Residence',
      "designer_in_residence_price" varchar NOT NULL DEFAULT '$5,000',
      "designer_in_residence_cadence" varchar NOT NULL DEFAULT '/ week',
      "designer_in_residence_availability" varchar NOT NULL DEFAULT '2 available',
      "designer_in_residence_summary" varchar NOT NULL DEFAULT 'A designer from my team embeds with yours to own execution, with design direction and hands-on guidance from me.',
      "designer_in_residence_description" varchar NOT NULL DEFAULT 'A designer from my team takes ownership of a well-defined problem and carries it through execution. Every designer has been trained by me in the intricacies of 0–1 work and consistently meets my quality bar. There’s less back-and-forth in this model and more focused, independent delivery.',
      "designer_in_residence_terms" varchar NOT NULL DEFAULT 'Billed every two weeks. Three-month minimum.',
      "updated_at" timestamp(3) with time zone,
      "created_at" timestamp(3) with time zone
    );

    ALTER TABLE "working_together" ENABLE ROW LEVEL SECURITY;

    CREATE TABLE IF NOT EXISTS "working_together_design_partner_steps" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY,
      "text" varchar NOT NULL,
      CONSTRAINT "working_together_design_partner_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."working_together" ("id") ON DELETE cascade
    );

    CREATE INDEX IF NOT EXISTS "working_together_design_partner_steps_order_idx" ON "working_together_design_partner_steps" ("_order");

    CREATE INDEX IF NOT EXISTS "working_together_design_partner_steps_parent_id_idx" ON "working_together_design_partner_steps" ("_parent_id");

    ALTER TABLE "working_together_design_partner_steps" ENABLE ROW LEVEL SECURITY;

    CREATE TABLE IF NOT EXISTS "working_together_designer_in_residence_steps" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY,
      "text" varchar NOT NULL,
      CONSTRAINT "working_together_designer_in_residence_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."working_together" ("id") ON DELETE cascade
    );

    CREATE INDEX IF NOT EXISTS "working_together_designer_in_residence_steps_order_idx" ON "working_together_designer_in_residence_steps" ("_order");

    CREATE INDEX IF NOT EXISTS "working_together_designer_in_residence_steps_parent_id_idx" ON "working_together_designer_in_residence_steps" ("_parent_id");

    ALTER TABLE "working_together_designer_in_residence_steps" ENABLE ROW LEVEL SECURITY;

    CREATE TABLE IF NOT EXISTS "working_together_rels" (
      "id" serial PRIMARY KEY,
      "order" integer,
      "parent_id" integer NOT NULL,
      "path" varchar NOT NULL,
      "projects_id" integer,
      CONSTRAINT "working_together_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."working_together" ("id") ON DELETE cascade,
      CONSTRAINT "working_together_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects" ("id") ON DELETE cascade
    );

    CREATE INDEX IF NOT EXISTS "working_together_rels_order_idx" ON "working_together_rels" ("order");

    CREATE INDEX IF NOT EXISTS "working_together_rels_parent_idx" ON "working_together_rels" ("parent_id");

    CREATE INDEX IF NOT EXISTS "working_together_rels_path_idx" ON "working_together_rels" ("path");

    CREATE INDEX IF NOT EXISTS "working_together_rels_projects_id_idx" ON "working_together_rels" ("projects_id");

    ALTER TABLE "working_together_rels" ENABLE ROW LEVEL SECURITY;

    -- Seed only the first document. Re-running the migration must preserve edits.
    DO $$
    DECLARE new_id integer;
    BEGIN
      INSERT INTO "working_together" ("updated_at", "created_at")
      SELECT now(), now() WHERE NOT EXISTS (SELECT 1 FROM "working_together")
      RETURNING "id" INTO new_id;

      IF new_id IS NOT NULL THEN

        INSERT INTO "working_together_design_partner_steps" ("_order", "_parent_id", "id", "text") VALUES
          (1, new_id, 'design-partner-step-1', 'I embed with your team and we collaborate to define goals and deliverables each week. No scope is too large.'),
          (2, new_id, 'design-partner-step-2', 'Available for Zoom or in-person check-ins on Tuesdays and Thursdays. Heads-down design time the rest of the week.'),
          (3, new_id, 'design-partner-step-3', 'Once we reach product market fit (typically after 9–12 months) I help hire and onboard your in-house design team.');

        INSERT INTO "working_together_rels" ("order", "parent_id", "path", "projects_id")
        SELECT seed.position, new_id, 'designPartner.examples', projects.id
        FROM (VALUES (1, 'dex'), (2, 'workmate'), (3, 'twinsi')) AS seed(position, slug)
        JOIN projects ON projects.slug = seed.slug;

        INSERT INTO "working_together_designer_in_residence_steps" ("_order", "_parent_id", "id", "text") VALUES
          (1, new_id, 'designer-in-residence-step-1', 'A Designer in Residence embeds with your team by joining your Slack and attending weekly meetings.'),
          (2, new_id, 'designer-in-residence-step-2', 'I act as a design manager—providing direction, feedback, and coaching throughout the week.'),
          (3, new_id, 'designer-in-residence-step-3', 'The Designer in Residence and I host weekly reviews to share progress and align on the next priorities.');

        INSERT INTO "working_together_rels" ("order", "parent_id", "path", "projects_id")
        SELECT seed.position, new_id, 'designerInResidence.examples', projects.id
        FROM (VALUES (1, 'sensible'), (2, 'supper'), (3, 'ora')) AS seed(position, slug)
        JOIN projects ON projects.slug = seed.slug;

      END IF;
    END $$;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP TABLE IF EXISTS "working_together_rels";
    DROP TABLE IF EXISTS "working_together_designer_in_residence_steps";
    DROP TABLE IF EXISTS "working_together_design_partner_steps";
    DROP TABLE IF EXISTS "working_together";
  `)
}
