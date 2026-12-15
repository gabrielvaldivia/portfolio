import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

// Runs before 20261215_220000, whose Pages update needs these columns. Gives Home, Talks
// and Chat fields of their own; 20261216_060000 fills them. Only adds, since the previous
// version of the site keeps serving while this runs.

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE public.pages
        ADD COLUMN intro jsonb,
        ADD COLUMN portrait_id integer,
        ADD COLUMN portrait_dark_id integer,
        ADD COLUMN chat_background jsonb,
        ADD COLUMN chat_instructions character varying;
    ALTER TABLE ONLY public.pages
        ADD CONSTRAINT pages_portrait_id_media_id_fk FOREIGN KEY (portrait_id) REFERENCES public.media(id) ON DELETE SET NULL;
    ALTER TABLE ONLY public.pages
        ADD CONSTRAINT pages_portrait_dark_id_media_id_fk FOREIGN KEY (portrait_dark_id) REFERENCES public.media(id) ON DELETE SET NULL;
    CREATE INDEX pages_portrait_idx ON public.pages USING btree (portrait_id);
    CREATE INDEX pages_portrait_dark_idx ON public.pages USING btree (portrait_dark_id);

    ALTER TABLE public.pages_talks ADD COLUMN location character varying;

    CREATE TYPE public.enum_pages_links_platform AS ENUM ('Email', 'Twitter', 'LinkedIn', 'Substack', 'Threads');
    CREATE TABLE public.pages_links (
        _order integer NOT NULL,
        _parent_id integer NOT NULL,
        id character varying NOT NULL,
        platform public.enum_pages_links_platform NOT NULL,
        url character varying NOT NULL
    );
    ALTER TABLE ONLY public.pages_links
        ADD CONSTRAINT pages_links_pkey PRIMARY KEY (id);
    ALTER TABLE ONLY public.pages_links
        ADD CONSTRAINT pages_links_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.pages(id) ON DELETE CASCADE;
    CREATE INDEX pages_links_order_idx ON public.pages_links USING btree (_order);
    CREATE INDEX pages_links_parent_id_idx ON public.pages_links USING btree (_parent_id);
    ALTER TABLE public.pages_links ENABLE ROW LEVEL SECURITY;

    CREATE TABLE public.pages_chat_questions (
        _order integer NOT NULL,
        _parent_id integer NOT NULL,
        id character varying NOT NULL,
        question character varying NOT NULL,
        answer jsonb NOT NULL
    );
    ALTER TABLE ONLY public.pages_chat_questions
        ADD CONSTRAINT pages_chat_questions_pkey PRIMARY KEY (id);
    ALTER TABLE ONLY public.pages_chat_questions
        ADD CONSTRAINT pages_chat_questions_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.pages(id) ON DELETE CASCADE;
    CREATE INDEX pages_chat_questions_order_idx ON public.pages_chat_questions USING btree (_order);
    CREATE INDEX pages_chat_questions_parent_id_idx ON public.pages_chat_questions USING btree (_parent_id);
    ALTER TABLE public.pages_chat_questions ENABLE ROW LEVEL SECURITY;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP TABLE public.pages_chat_questions;
    DROP TABLE public.pages_links;
    DROP TYPE public.enum_pages_links_platform;
    ALTER TABLE public.pages_talks DROP COLUMN location;
    ALTER TABLE public.pages
        DROP COLUMN intro,
        DROP COLUMN portrait_id,
        DROP COLUMN portrait_dark_id,
        DROP COLUMN chat_background,
        DROP COLUMN chat_instructions;
  `)
}
