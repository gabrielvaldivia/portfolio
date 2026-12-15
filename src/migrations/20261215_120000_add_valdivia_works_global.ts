import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

// Adds the Valdivia Works global (Home and About for valdivia.works). Purely
// additive: it creates the studio tables and enums, and adds the MCP key
// permission columns for the new global. It changes nothing else.
// Generated from Payload's schema push and checked against it.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TYPE public.enum_studio_blocks_about_section_columns AS ENUM ('1', '2', '3', '4', '5', '6');

    CREATE TYPE public.enum_studio_blocks_about_section_rows AS ENUM ('auto', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10');

    CREATE TYPE public.enum_studio_blocks_callout_columns AS ENUM ('1', '2', '3', '4', '5', '6');

    CREATE TYPE public.enum_studio_blocks_callout_rows AS ENUM ('auto', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10');

    CREATE TYPE public.enum_studio_blocks_h_scroll_columns AS ENUM ('1', '2', '3', '4', '5', '6');

    CREATE TYPE public.enum_studio_blocks_h_scroll_rows AS ENUM ('auto', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10');

    CREATE TYPE public.enum_studio_blocks_h_scroll_source AS ENUM ('featuredProjects', 'featuredTestimonials');

    CREATE TYPE public.enum_studio_blocks_hero_columns AS ENUM ('1', '2', '3', '4', '5', '6');

    CREATE TYPE public.enum_studio_blocks_hero_rows AS ENUM ('auto', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10');

    CREATE TYPE public.enum_studio_blocks_marquee_section_columns AS ENUM ('1', '2', '3', '4', '5', '6');

    CREATE TYPE public.enum_studio_blocks_marquee_section_rows AS ENUM ('auto', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10');

    CREATE TYPE public.enum_studio_blocks_numbered_grid_columns AS ENUM ('1', '2', '3', '4', '5', '6');

    CREATE TYPE public.enum_studio_blocks_numbered_grid_rows AS ENUM ('auto', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10');

    CREATE TYPE public.enum_studio_blocks_pill_grid_columns AS ENUM ('1', '2', '3', '4', '5', '6');

    CREATE TYPE public.enum_studio_blocks_pill_grid_rows AS ENUM ('auto', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10');

    CREATE TYPE public.enum_studio_blocks_pill_grid_source AS ENUM ('featuredServices');

    CREATE TYPE public.enum_studio_blocks_social_links_columns AS ENUM ('1', '2', '3', '4', '5', '6');

    CREATE TYPE public.enum_studio_blocks_social_links_links_platform AS ENUM ('Email', 'Twitter', 'LinkedIn', 'Substack', 'Threads');

    CREATE TYPE public.enum_studio_blocks_social_links_rows AS ENUM ('auto', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10');

    CREATE TABLE public.studio (
        id integer NOT NULL,
        home_meta_title character varying,
        home_meta_description character varying,
        home_meta_image_id integer,
        about_meta_title character varying,
        about_meta_description character varying,
        about_meta_image_id integer,
        site_title character varying DEFAULT 'Valdivia Works'::character varying,
        site_description character varying,
        social_image_id integer,
        updated_at timestamp(3) with time zone,
        created_at timestamp(3) with time zone
    );

    CREATE TABLE public.studio_blocks_about_bio_section (
        _order integer NOT NULL,
        _parent_id integer NOT NULL,
        _path text NOT NULL,
        id character varying NOT NULL,
        title character varying,
        bio jsonb,
        block_name character varying
    );

    CREATE TABLE public.studio_blocks_about_interviews_section (
        _order integer NOT NULL,
        _parent_id integer NOT NULL,
        _path text NOT NULL,
        id character varying NOT NULL,
        title character varying DEFAULT 'Interviews'::character varying,
        block_name character varying
    );

    CREATE TABLE public.studio_blocks_about_interviews_section_interviews (
        _order integer NOT NULL,
        _parent_id character varying NOT NULL,
        id character varying NOT NULL,
        title character varying NOT NULL,
        event character varying NOT NULL,
        year character varying,
        duration character varying,
        url character varying,
        thumbnail_id integer
    );

    CREATE TABLE public.studio_blocks_about_patents_section (
        _order integer NOT NULL,
        _parent_id integer NOT NULL,
        _path text NOT NULL,
        id character varying NOT NULL,
        title character varying DEFAULT 'Patents'::character varying,
        block_name character varying
    );

    CREATE TABLE public.studio_blocks_about_patents_section_patents (
        _order integer NOT NULL,
        _parent_id character varying NOT NULL,
        id character varying NOT NULL,
        patent_id character varying NOT NULL,
        title character varying NOT NULL,
        url character varying
    );

    CREATE TABLE public.studio_blocks_about_playground_section (
        _order integer NOT NULL,
        _parent_id integer NOT NULL,
        _path text NOT NULL,
        id character varying NOT NULL,
        title character varying DEFAULT 'Playground'::character varying,
        item_limit numeric DEFAULT 5,
        link_text character varying DEFAULT 'View all'::character varying,
        block_name character varying
    );

    CREATE TABLE public.studio_blocks_about_section (
        _order integer NOT NULL,
        _parent_id integer NOT NULL,
        _path text NOT NULL,
        id character varying NOT NULL,
        columns public.enum_studio_blocks_about_section_columns DEFAULT '6'::public.enum_studio_blocks_about_section_columns,
        rows public.enum_studio_blocks_about_section_rows DEFAULT 'auto'::public.enum_studio_blocks_about_section_rows,
        image_id integer,
        image_dark_id integer,
        heading character varying,
        text jsonb,
        block_name character varying
    );

    CREATE TABLE public.studio_blocks_about_talks_section (
        _order integer NOT NULL,
        _parent_id integer NOT NULL,
        _path text NOT NULL,
        id character varying NOT NULL,
        title character varying DEFAULT 'Talks'::character varying,
        block_name character varying
    );

    CREATE TABLE public.studio_blocks_about_talks_section_talks (
        _order integer NOT NULL,
        _parent_id character varying NOT NULL,
        id character varying NOT NULL,
        title character varying NOT NULL,
        event character varying NOT NULL,
        year character varying,
        duration character varying,
        url character varying,
        thumbnail_id integer
    );

    CREATE TABLE public.studio_blocks_callout (
        _order integer NOT NULL,
        _parent_id integer NOT NULL,
        _path text NOT NULL,
        id character varying NOT NULL,
        columns public.enum_studio_blocks_callout_columns DEFAULT '6'::public.enum_studio_blocks_callout_columns,
        rows public.enum_studio_blocks_callout_rows DEFAULT 'auto'::public.enum_studio_blocks_callout_rows,
        heading character varying,
        text jsonb,
        availability character varying,
        block_name character varying
    );

    CREATE TABLE public.studio_blocks_h_scroll (
        _order integer NOT NULL,
        _parent_id integer NOT NULL,
        _path text NOT NULL,
        id character varying NOT NULL,
        columns public.enum_studio_blocks_h_scroll_columns DEFAULT '6'::public.enum_studio_blocks_h_scroll_columns,
        rows public.enum_studio_blocks_h_scroll_rows DEFAULT 'auto'::public.enum_studio_blocks_h_scroll_rows,
        title character varying,
        source public.enum_studio_blocks_h_scroll_source NOT NULL,
        full_width boolean DEFAULT false,
        block_name character varying
    );

    CREATE TABLE public.studio_blocks_hero (
        _order integer NOT NULL,
        _parent_id integer NOT NULL,
        _path text NOT NULL,
        id character varying NOT NULL,
        columns public.enum_studio_blocks_hero_columns DEFAULT '6'::public.enum_studio_blocks_hero_columns,
        rows public.enum_studio_blocks_hero_rows DEFAULT 'auto'::public.enum_studio_blocks_hero_rows,
        heading character varying NOT NULL,
        full_width boolean DEFAULT false,
        block_name character varying
    );

    CREATE TABLE public.studio_blocks_hero_slides (
        _order integer NOT NULL,
        _parent_id character varying NOT NULL,
        id character varying NOT NULL,
        project_id integer NOT NULL,
        image_id integer,
        title character varying,
        description character varying,
        gradient_color character varying,
        testimonial_quote character varying,
        testimonial_name character varying
    );

    CREATE TABLE public.studio_blocks_marquee_section (
        _order integer NOT NULL,
        _parent_id integer NOT NULL,
        _path text NOT NULL,
        id character varying NOT NULL,
        columns public.enum_studio_blocks_marquee_section_columns DEFAULT '6'::public.enum_studio_blocks_marquee_section_columns,
        rows public.enum_studio_blocks_marquee_section_rows DEFAULT 'auto'::public.enum_studio_blocks_marquee_section_rows,
        title character varying DEFAULT 'Work'::character varying,
        link_url character varying DEFAULT '/work'::character varying,
        link_text character varying DEFAULT 'See all'::character varying,
        speed numeric DEFAULT 60,
        font_size numeric DEFAULT 48,
        gap numeric DEFAULT 60,
        opacity numeric DEFAULT 30,
        block_name character varying
    );

    CREATE TABLE public.studio_blocks_numbered_grid (
        _order integer NOT NULL,
        _parent_id integer NOT NULL,
        _path text NOT NULL,
        id character varying NOT NULL,
        columns public.enum_studio_blocks_numbered_grid_columns DEFAULT '6'::public.enum_studio_blocks_numbered_grid_columns,
        rows public.enum_studio_blocks_numbered_grid_rows DEFAULT 'auto'::public.enum_studio_blocks_numbered_grid_rows,
        title character varying DEFAULT 'Approach'::character varying,
        block_name character varying
    );

    CREATE TABLE public.studio_blocks_numbered_grid_items (
        _order integer NOT NULL,
        _parent_id character varying NOT NULL,
        id character varying NOT NULL,
        title character varying NOT NULL,
        text jsonb NOT NULL
    );

    CREATE TABLE public.studio_blocks_pill_grid (
        _order integer NOT NULL,
        _parent_id integer NOT NULL,
        _path text NOT NULL,
        id character varying NOT NULL,
        columns public.enum_studio_blocks_pill_grid_columns DEFAULT '6'::public.enum_studio_blocks_pill_grid_columns,
        rows public.enum_studio_blocks_pill_grid_rows DEFAULT 'auto'::public.enum_studio_blocks_pill_grid_rows,
        title character varying DEFAULT 'Capabilities'::character varying,
        source public.enum_studio_blocks_pill_grid_source DEFAULT 'featuredServices'::public.enum_studio_blocks_pill_grid_source NOT NULL,
        block_name character varying
    );

    CREATE TABLE public.studio_blocks_social_links (
        _order integer NOT NULL,
        _parent_id integer NOT NULL,
        _path text NOT NULL,
        id character varying NOT NULL,
        columns public.enum_studio_blocks_social_links_columns DEFAULT '6'::public.enum_studio_blocks_social_links_columns,
        rows public.enum_studio_blocks_social_links_rows DEFAULT 'auto'::public.enum_studio_blocks_social_links_rows,
        title character varying DEFAULT 'Building something new? Let''s talk.'::character varying,
        block_name character varying
    );

    CREATE TABLE public.studio_blocks_social_links_links (
        _order integer NOT NULL,
        _parent_id character varying NOT NULL,
        id character varying NOT NULL,
        platform public.enum_studio_blocks_social_links_links_platform NOT NULL,
        url character varying NOT NULL
    );

    CREATE TABLE public.studio_rels (
        id integer NOT NULL,
        "order" integer,
        parent_id integer NOT NULL,
        path character varying NOT NULL,
        projects_id integer,
        people_id integer,
        clients_id integer
    );

    CREATE TABLE public.studio_texts (
        id integer NOT NULL,
        "order" integer NOT NULL,
        parent_id integer NOT NULL,
        path character varying NOT NULL,
        text character varying
    );

    CREATE SEQUENCE public.studio_id_seq AS integer;

    ALTER SEQUENCE public.studio_id_seq OWNED BY public.studio.id;

    CREATE SEQUENCE public.studio_rels_id_seq AS integer;

    ALTER SEQUENCE public.studio_rels_id_seq OWNED BY public.studio_rels.id;

    CREATE SEQUENCE public.studio_texts_id_seq AS integer;

    ALTER SEQUENCE public.studio_texts_id_seq OWNED BY public.studio_texts.id;

    ALTER TABLE ONLY public.studio ALTER COLUMN id SET DEFAULT nextval('public.studio_id_seq'::regclass);

    ALTER TABLE ONLY public.studio_rels ALTER COLUMN id SET DEFAULT nextval('public.studio_rels_id_seq'::regclass);

    ALTER TABLE ONLY public.studio_texts ALTER COLUMN id SET DEFAULT nextval('public.studio_texts_id_seq'::regclass);

    ALTER TABLE ONLY public.studio_blocks_about_bio_section
        ADD CONSTRAINT studio_blocks_about_bio_section_pkey PRIMARY KEY (id);

    ALTER TABLE ONLY public.studio_blocks_about_interviews_section_interviews
        ADD CONSTRAINT studio_blocks_about_interviews_section_interviews_pkey PRIMARY KEY (id);

    ALTER TABLE ONLY public.studio_blocks_about_interviews_section
        ADD CONSTRAINT studio_blocks_about_interviews_section_pkey PRIMARY KEY (id);

    ALTER TABLE ONLY public.studio_blocks_about_patents_section_patents
        ADD CONSTRAINT studio_blocks_about_patents_section_patents_pkey PRIMARY KEY (id);

    ALTER TABLE ONLY public.studio_blocks_about_patents_section
        ADD CONSTRAINT studio_blocks_about_patents_section_pkey PRIMARY KEY (id);

    ALTER TABLE ONLY public.studio_blocks_about_playground_section
        ADD CONSTRAINT studio_blocks_about_playground_section_pkey PRIMARY KEY (id);

    ALTER TABLE ONLY public.studio_blocks_about_section
        ADD CONSTRAINT studio_blocks_about_section_pkey PRIMARY KEY (id);

    ALTER TABLE ONLY public.studio_blocks_about_talks_section
        ADD CONSTRAINT studio_blocks_about_talks_section_pkey PRIMARY KEY (id);

    ALTER TABLE ONLY public.studio_blocks_about_talks_section_talks
        ADD CONSTRAINT studio_blocks_about_talks_section_talks_pkey PRIMARY KEY (id);

    ALTER TABLE ONLY public.studio_blocks_callout
        ADD CONSTRAINT studio_blocks_callout_pkey PRIMARY KEY (id);

    ALTER TABLE ONLY public.studio_blocks_h_scroll
        ADD CONSTRAINT studio_blocks_h_scroll_pkey PRIMARY KEY (id);

    ALTER TABLE ONLY public.studio_blocks_hero
        ADD CONSTRAINT studio_blocks_hero_pkey PRIMARY KEY (id);

    ALTER TABLE ONLY public.studio_blocks_hero_slides
        ADD CONSTRAINT studio_blocks_hero_slides_pkey PRIMARY KEY (id);

    ALTER TABLE ONLY public.studio_blocks_marquee_section
        ADD CONSTRAINT studio_blocks_marquee_section_pkey PRIMARY KEY (id);

    ALTER TABLE ONLY public.studio_blocks_numbered_grid_items
        ADD CONSTRAINT studio_blocks_numbered_grid_items_pkey PRIMARY KEY (id);

    ALTER TABLE ONLY public.studio_blocks_numbered_grid
        ADD CONSTRAINT studio_blocks_numbered_grid_pkey PRIMARY KEY (id);

    ALTER TABLE ONLY public.studio_blocks_pill_grid
        ADD CONSTRAINT studio_blocks_pill_grid_pkey PRIMARY KEY (id);

    ALTER TABLE ONLY public.studio_blocks_social_links_links
        ADD CONSTRAINT studio_blocks_social_links_links_pkey PRIMARY KEY (id);

    ALTER TABLE ONLY public.studio_blocks_social_links
        ADD CONSTRAINT studio_blocks_social_links_pkey PRIMARY KEY (id);

    ALTER TABLE ONLY public.studio
        ADD CONSTRAINT studio_pkey PRIMARY KEY (id);

    ALTER TABLE ONLY public.studio_rels
        ADD CONSTRAINT studio_rels_pkey PRIMARY KEY (id);

    ALTER TABLE ONLY public.studio_texts
        ADD CONSTRAINT studio_texts_pkey PRIMARY KEY (id);

    ALTER TABLE ONLY public.studio
        ADD CONSTRAINT studio_about_meta_image_id_media_id_fk FOREIGN KEY (about_meta_image_id) REFERENCES public.media(id) ON DELETE SET NULL;

    ALTER TABLE ONLY public.studio_blocks_about_bio_section
        ADD CONSTRAINT studio_blocks_about_bio_section_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.studio(id) ON DELETE CASCADE;

    ALTER TABLE ONLY public.studio_blocks_about_interviews_section_interviews
        ADD CONSTRAINT studio_blocks_about_interviews_section_interviews_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.studio_blocks_about_interviews_section(id) ON DELETE CASCADE;

    ALTER TABLE ONLY public.studio_blocks_about_interviews_section_interviews
        ADD CONSTRAINT studio_blocks_about_interviews_section_interviews_thumbnail_id_ FOREIGN KEY (thumbnail_id) REFERENCES public.media(id) ON DELETE SET NULL;

    ALTER TABLE ONLY public.studio_blocks_about_interviews_section
        ADD CONSTRAINT studio_blocks_about_interviews_section_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.studio(id) ON DELETE CASCADE;

    ALTER TABLE ONLY public.studio_blocks_about_patents_section
        ADD CONSTRAINT studio_blocks_about_patents_section_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.studio(id) ON DELETE CASCADE;

    ALTER TABLE ONLY public.studio_blocks_about_patents_section_patents
        ADD CONSTRAINT studio_blocks_about_patents_section_patents_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.studio_blocks_about_patents_section(id) ON DELETE CASCADE;

    ALTER TABLE ONLY public.studio_blocks_about_playground_section
        ADD CONSTRAINT studio_blocks_about_playground_section_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.studio(id) ON DELETE CASCADE;

    ALTER TABLE ONLY public.studio_blocks_about_section
        ADD CONSTRAINT studio_blocks_about_section_image_dark_id_media_id_fk FOREIGN KEY (image_dark_id) REFERENCES public.media(id) ON DELETE SET NULL;

    ALTER TABLE ONLY public.studio_blocks_about_section
        ADD CONSTRAINT studio_blocks_about_section_image_id_media_id_fk FOREIGN KEY (image_id) REFERENCES public.media(id) ON DELETE SET NULL;

    ALTER TABLE ONLY public.studio_blocks_about_section
        ADD CONSTRAINT studio_blocks_about_section_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.studio(id) ON DELETE CASCADE;

    ALTER TABLE ONLY public.studio_blocks_about_talks_section
        ADD CONSTRAINT studio_blocks_about_talks_section_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.studio(id) ON DELETE CASCADE;

    ALTER TABLE ONLY public.studio_blocks_about_talks_section_talks
        ADD CONSTRAINT studio_blocks_about_talks_section_talks_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.studio_blocks_about_talks_section(id) ON DELETE CASCADE;

    ALTER TABLE ONLY public.studio_blocks_about_talks_section_talks
        ADD CONSTRAINT studio_blocks_about_talks_section_talks_thumbnail_id_media_id_f FOREIGN KEY (thumbnail_id) REFERENCES public.media(id) ON DELETE SET NULL;

    ALTER TABLE ONLY public.studio_blocks_callout
        ADD CONSTRAINT studio_blocks_callout_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.studio(id) ON DELETE CASCADE;

    ALTER TABLE ONLY public.studio_blocks_h_scroll
        ADD CONSTRAINT studio_blocks_h_scroll_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.studio(id) ON DELETE CASCADE;

    ALTER TABLE ONLY public.studio_blocks_hero
        ADD CONSTRAINT studio_blocks_hero_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.studio(id) ON DELETE CASCADE;

    ALTER TABLE ONLY public.studio_blocks_hero_slides
        ADD CONSTRAINT studio_blocks_hero_slides_image_id_media_id_fk FOREIGN KEY (image_id) REFERENCES public.media(id) ON DELETE SET NULL;

    ALTER TABLE ONLY public.studio_blocks_hero_slides
        ADD CONSTRAINT studio_blocks_hero_slides_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.studio_blocks_hero(id) ON DELETE CASCADE;

    ALTER TABLE ONLY public.studio_blocks_hero_slides
        ADD CONSTRAINT studio_blocks_hero_slides_project_id_projects_id_fk FOREIGN KEY (project_id) REFERENCES public.projects(id) ON DELETE SET NULL;

    ALTER TABLE ONLY public.studio_blocks_marquee_section
        ADD CONSTRAINT studio_blocks_marquee_section_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.studio(id) ON DELETE CASCADE;

    ALTER TABLE ONLY public.studio_blocks_numbered_grid_items
        ADD CONSTRAINT studio_blocks_numbered_grid_items_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.studio_blocks_numbered_grid(id) ON DELETE CASCADE;

    ALTER TABLE ONLY public.studio_blocks_numbered_grid
        ADD CONSTRAINT studio_blocks_numbered_grid_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.studio(id) ON DELETE CASCADE;

    ALTER TABLE ONLY public.studio_blocks_pill_grid
        ADD CONSTRAINT studio_blocks_pill_grid_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.studio(id) ON DELETE CASCADE;

    ALTER TABLE ONLY public.studio_blocks_social_links_links
        ADD CONSTRAINT studio_blocks_social_links_links_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.studio_blocks_social_links(id) ON DELETE CASCADE;

    ALTER TABLE ONLY public.studio_blocks_social_links
        ADD CONSTRAINT studio_blocks_social_links_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.studio(id) ON DELETE CASCADE;

    ALTER TABLE ONLY public.studio
        ADD CONSTRAINT studio_home_meta_image_id_media_id_fk FOREIGN KEY (home_meta_image_id) REFERENCES public.media(id) ON DELETE SET NULL;

    ALTER TABLE ONLY public.studio_rels
        ADD CONSTRAINT studio_rels_clients_fk FOREIGN KEY (clients_id) REFERENCES public.clients(id) ON DELETE CASCADE;

    ALTER TABLE ONLY public.studio_rels
        ADD CONSTRAINT studio_rels_parent_fk FOREIGN KEY (parent_id) REFERENCES public.studio(id) ON DELETE CASCADE;

    ALTER TABLE ONLY public.studio_rels
        ADD CONSTRAINT studio_rels_people_fk FOREIGN KEY (people_id) REFERENCES public.people(id) ON DELETE CASCADE;

    ALTER TABLE ONLY public.studio_rels
        ADD CONSTRAINT studio_rels_projects_fk FOREIGN KEY (projects_id) REFERENCES public.projects(id) ON DELETE CASCADE;

    ALTER TABLE ONLY public.studio
        ADD CONSTRAINT studio_social_image_id_media_id_fk FOREIGN KEY (social_image_id) REFERENCES public.media(id) ON DELETE SET NULL;

    ALTER TABLE ONLY public.studio_texts
        ADD CONSTRAINT studio_texts_parent_fk FOREIGN KEY (parent_id) REFERENCES public.studio(id) ON DELETE CASCADE;

    CREATE INDEX studio_about_meta_about_meta_image_idx ON public.studio USING btree (about_meta_image_id);

    CREATE INDEX studio_blocks_about_bio_section_order_idx ON public.studio_blocks_about_bio_section USING btree (_order);

    CREATE INDEX studio_blocks_about_bio_section_parent_id_idx ON public.studio_blocks_about_bio_section USING btree (_parent_id);

    CREATE INDEX studio_blocks_about_bio_section_path_idx ON public.studio_blocks_about_bio_section USING btree (_path);

    CREATE INDEX studio_blocks_about_interviews_section_interviews_order_idx ON public.studio_blocks_about_interviews_section_interviews USING btree (_order);

    CREATE INDEX studio_blocks_about_interviews_section_interviews_parent_id_idx ON public.studio_blocks_about_interviews_section_interviews USING btree (_parent_id);

    CREATE INDEX studio_blocks_about_interviews_section_interviews_thumbn_idx ON public.studio_blocks_about_interviews_section_interviews USING btree (thumbnail_id);

    CREATE INDEX studio_blocks_about_interviews_section_order_idx ON public.studio_blocks_about_interviews_section USING btree (_order);

    CREATE INDEX studio_blocks_about_interviews_section_parent_id_idx ON public.studio_blocks_about_interviews_section USING btree (_parent_id);

    CREATE INDEX studio_blocks_about_interviews_section_path_idx ON public.studio_blocks_about_interviews_section USING btree (_path);

    CREATE INDEX studio_blocks_about_patents_section_order_idx ON public.studio_blocks_about_patents_section USING btree (_order);

    CREATE INDEX studio_blocks_about_patents_section_parent_id_idx ON public.studio_blocks_about_patents_section USING btree (_parent_id);

    CREATE INDEX studio_blocks_about_patents_section_patents_order_idx ON public.studio_blocks_about_patents_section_patents USING btree (_order);

    CREATE INDEX studio_blocks_about_patents_section_patents_parent_id_idx ON public.studio_blocks_about_patents_section_patents USING btree (_parent_id);

    CREATE INDEX studio_blocks_about_patents_section_path_idx ON public.studio_blocks_about_patents_section USING btree (_path);

    CREATE INDEX studio_blocks_about_playground_section_order_idx ON public.studio_blocks_about_playground_section USING btree (_order);

    CREATE INDEX studio_blocks_about_playground_section_parent_id_idx ON public.studio_blocks_about_playground_section USING btree (_parent_id);

    CREATE INDEX studio_blocks_about_playground_section_path_idx ON public.studio_blocks_about_playground_section USING btree (_path);

    CREATE INDEX studio_blocks_about_section_image_dark_idx ON public.studio_blocks_about_section USING btree (image_dark_id);

    CREATE INDEX studio_blocks_about_section_image_idx ON public.studio_blocks_about_section USING btree (image_id);

    CREATE INDEX studio_blocks_about_section_order_idx ON public.studio_blocks_about_section USING btree (_order);

    CREATE INDEX studio_blocks_about_section_parent_id_idx ON public.studio_blocks_about_section USING btree (_parent_id);

    CREATE INDEX studio_blocks_about_section_path_idx ON public.studio_blocks_about_section USING btree (_path);

    CREATE INDEX studio_blocks_about_talks_section_order_idx ON public.studio_blocks_about_talks_section USING btree (_order);

    CREATE INDEX studio_blocks_about_talks_section_parent_id_idx ON public.studio_blocks_about_talks_section USING btree (_parent_id);

    CREATE INDEX studio_blocks_about_talks_section_path_idx ON public.studio_blocks_about_talks_section USING btree (_path);

    CREATE INDEX studio_blocks_about_talks_section_talks_order_idx ON public.studio_blocks_about_talks_section_talks USING btree (_order);

    CREATE INDEX studio_blocks_about_talks_section_talks_parent_id_idx ON public.studio_blocks_about_talks_section_talks USING btree (_parent_id);

    CREATE INDEX studio_blocks_about_talks_section_talks_thumbnail_idx ON public.studio_blocks_about_talks_section_talks USING btree (thumbnail_id);

    CREATE INDEX studio_blocks_callout_order_idx ON public.studio_blocks_callout USING btree (_order);

    CREATE INDEX studio_blocks_callout_parent_id_idx ON public.studio_blocks_callout USING btree (_parent_id);

    CREATE INDEX studio_blocks_callout_path_idx ON public.studio_blocks_callout USING btree (_path);

    CREATE INDEX studio_blocks_h_scroll_order_idx ON public.studio_blocks_h_scroll USING btree (_order);

    CREATE INDEX studio_blocks_h_scroll_parent_id_idx ON public.studio_blocks_h_scroll USING btree (_parent_id);

    CREATE INDEX studio_blocks_h_scroll_path_idx ON public.studio_blocks_h_scroll USING btree (_path);

    CREATE INDEX studio_blocks_hero_order_idx ON public.studio_blocks_hero USING btree (_order);

    CREATE INDEX studio_blocks_hero_parent_id_idx ON public.studio_blocks_hero USING btree (_parent_id);

    CREATE INDEX studio_blocks_hero_path_idx ON public.studio_blocks_hero USING btree (_path);

    CREATE INDEX studio_blocks_hero_slides_image_idx ON public.studio_blocks_hero_slides USING btree (image_id);

    CREATE INDEX studio_blocks_hero_slides_order_idx ON public.studio_blocks_hero_slides USING btree (_order);

    CREATE INDEX studio_blocks_hero_slides_parent_id_idx ON public.studio_blocks_hero_slides USING btree (_parent_id);

    CREATE INDEX studio_blocks_hero_slides_project_idx ON public.studio_blocks_hero_slides USING btree (project_id);

    CREATE INDEX studio_blocks_marquee_section_order_idx ON public.studio_blocks_marquee_section USING btree (_order);

    CREATE INDEX studio_blocks_marquee_section_parent_id_idx ON public.studio_blocks_marquee_section USING btree (_parent_id);

    CREATE INDEX studio_blocks_marquee_section_path_idx ON public.studio_blocks_marquee_section USING btree (_path);

    CREATE INDEX studio_blocks_numbered_grid_items_order_idx ON public.studio_blocks_numbered_grid_items USING btree (_order);

    CREATE INDEX studio_blocks_numbered_grid_items_parent_id_idx ON public.studio_blocks_numbered_grid_items USING btree (_parent_id);

    CREATE INDEX studio_blocks_numbered_grid_order_idx ON public.studio_blocks_numbered_grid USING btree (_order);

    CREATE INDEX studio_blocks_numbered_grid_parent_id_idx ON public.studio_blocks_numbered_grid USING btree (_parent_id);

    CREATE INDEX studio_blocks_numbered_grid_path_idx ON public.studio_blocks_numbered_grid USING btree (_path);

    CREATE INDEX studio_blocks_pill_grid_order_idx ON public.studio_blocks_pill_grid USING btree (_order);

    CREATE INDEX studio_blocks_pill_grid_parent_id_idx ON public.studio_blocks_pill_grid USING btree (_parent_id);

    CREATE INDEX studio_blocks_pill_grid_path_idx ON public.studio_blocks_pill_grid USING btree (_path);

    CREATE INDEX studio_blocks_social_links_links_order_idx ON public.studio_blocks_social_links_links USING btree (_order);

    CREATE INDEX studio_blocks_social_links_links_parent_id_idx ON public.studio_blocks_social_links_links USING btree (_parent_id);

    CREATE INDEX studio_blocks_social_links_order_idx ON public.studio_blocks_social_links USING btree (_order);

    CREATE INDEX studio_blocks_social_links_parent_id_idx ON public.studio_blocks_social_links USING btree (_parent_id);

    CREATE INDEX studio_blocks_social_links_path_idx ON public.studio_blocks_social_links USING btree (_path);

    CREATE INDEX studio_home_meta_home_meta_image_idx ON public.studio USING btree (home_meta_image_id);

    CREATE INDEX studio_rels_clients_id_idx ON public.studio_rels USING btree (clients_id);

    CREATE INDEX studio_rels_order_idx ON public.studio_rels USING btree ("order");

    CREATE INDEX studio_rels_parent_idx ON public.studio_rels USING btree (parent_id);

    CREATE INDEX studio_rels_path_idx ON public.studio_rels USING btree (path);

    CREATE INDEX studio_rels_people_id_idx ON public.studio_rels USING btree (people_id);

    CREATE INDEX studio_rels_projects_id_idx ON public.studio_rels USING btree (projects_id);

    CREATE INDEX studio_social_image_idx ON public.studio USING btree (social_image_id);

    CREATE INDEX studio_texts_order_parent ON public.studio_texts USING btree ("order", parent_id);

    ALTER TABLE public.studio ENABLE ROW LEVEL SECURITY;

    ALTER TABLE public.studio_blocks_about_bio_section ENABLE ROW LEVEL SECURITY;

    ALTER TABLE public.studio_blocks_about_interviews_section ENABLE ROW LEVEL SECURITY;

    ALTER TABLE public.studio_blocks_about_interviews_section_interviews ENABLE ROW LEVEL SECURITY;

    ALTER TABLE public.studio_blocks_about_patents_section ENABLE ROW LEVEL SECURITY;

    ALTER TABLE public.studio_blocks_about_patents_section_patents ENABLE ROW LEVEL SECURITY;

    ALTER TABLE public.studio_blocks_about_playground_section ENABLE ROW LEVEL SECURITY;

    ALTER TABLE public.studio_blocks_about_section ENABLE ROW LEVEL SECURITY;

    ALTER TABLE public.studio_blocks_about_talks_section ENABLE ROW LEVEL SECURITY;

    ALTER TABLE public.studio_blocks_about_talks_section_talks ENABLE ROW LEVEL SECURITY;

    ALTER TABLE public.studio_blocks_callout ENABLE ROW LEVEL SECURITY;

    ALTER TABLE public.studio_blocks_h_scroll ENABLE ROW LEVEL SECURITY;

    ALTER TABLE public.studio_blocks_hero ENABLE ROW LEVEL SECURITY;

    ALTER TABLE public.studio_blocks_hero_slides ENABLE ROW LEVEL SECURITY;

    ALTER TABLE public.studio_blocks_marquee_section ENABLE ROW LEVEL SECURITY;

    ALTER TABLE public.studio_blocks_numbered_grid ENABLE ROW LEVEL SECURITY;

    ALTER TABLE public.studio_blocks_numbered_grid_items ENABLE ROW LEVEL SECURITY;

    ALTER TABLE public.studio_blocks_pill_grid ENABLE ROW LEVEL SECURITY;

    ALTER TABLE public.studio_blocks_social_links ENABLE ROW LEVEL SECURITY;

    ALTER TABLE public.studio_blocks_social_links_links ENABLE ROW LEVEL SECURITY;

    ALTER TABLE public.studio_rels ENABLE ROW LEVEL SECURITY;

    ALTER TABLE public.studio_texts ENABLE ROW LEVEL SECURITY;

    ALTER TABLE public.payload_mcp_api_keys ADD COLUMN valdivia_works_find boolean DEFAULT false;

    ALTER TABLE public.payload_mcp_api_keys ADD COLUMN valdivia_works_update boolean DEFAULT false;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE public.payload_mcp_api_keys DROP COLUMN IF EXISTS valdivia_works_find;

    ALTER TABLE public.payload_mcp_api_keys DROP COLUMN IF EXISTS valdivia_works_update;

    DROP TABLE IF EXISTS public.studio_texts CASCADE;

    DROP TABLE IF EXISTS public.studio_rels CASCADE;

    DROP TABLE IF EXISTS public.studio_blocks_social_links_links CASCADE;

    DROP TABLE IF EXISTS public.studio_blocks_social_links CASCADE;

    DROP TABLE IF EXISTS public.studio_blocks_pill_grid CASCADE;

    DROP TABLE IF EXISTS public.studio_blocks_numbered_grid_items CASCADE;

    DROP TABLE IF EXISTS public.studio_blocks_numbered_grid CASCADE;

    DROP TABLE IF EXISTS public.studio_blocks_marquee_section CASCADE;

    DROP TABLE IF EXISTS public.studio_blocks_hero_slides CASCADE;

    DROP TABLE IF EXISTS public.studio_blocks_hero CASCADE;

    DROP TABLE IF EXISTS public.studio_blocks_h_scroll CASCADE;

    DROP TABLE IF EXISTS public.studio_blocks_callout CASCADE;

    DROP TABLE IF EXISTS public.studio_blocks_about_talks_section_talks CASCADE;

    DROP TABLE IF EXISTS public.studio_blocks_about_talks_section CASCADE;

    DROP TABLE IF EXISTS public.studio_blocks_about_section CASCADE;

    DROP TABLE IF EXISTS public.studio_blocks_about_playground_section CASCADE;

    DROP TABLE IF EXISTS public.studio_blocks_about_patents_section_patents CASCADE;

    DROP TABLE IF EXISTS public.studio_blocks_about_patents_section CASCADE;

    DROP TABLE IF EXISTS public.studio_blocks_about_interviews_section_interviews CASCADE;

    DROP TABLE IF EXISTS public.studio_blocks_about_interviews_section CASCADE;

    DROP TABLE IF EXISTS public.studio_blocks_about_bio_section CASCADE;

    DROP TABLE IF EXISTS public.studio CASCADE;

    DROP TYPE IF EXISTS public.enum_studio_blocks_about_section_columns;

    DROP TYPE IF EXISTS public.enum_studio_blocks_about_section_rows;

    DROP TYPE IF EXISTS public.enum_studio_blocks_callout_columns;

    DROP TYPE IF EXISTS public.enum_studio_blocks_callout_rows;

    DROP TYPE IF EXISTS public.enum_studio_blocks_h_scroll_columns;

    DROP TYPE IF EXISTS public.enum_studio_blocks_h_scroll_rows;

    DROP TYPE IF EXISTS public.enum_studio_blocks_h_scroll_source;

    DROP TYPE IF EXISTS public.enum_studio_blocks_hero_columns;

    DROP TYPE IF EXISTS public.enum_studio_blocks_hero_rows;

    DROP TYPE IF EXISTS public.enum_studio_blocks_marquee_section_columns;

    DROP TYPE IF EXISTS public.enum_studio_blocks_marquee_section_rows;

    DROP TYPE IF EXISTS public.enum_studio_blocks_numbered_grid_columns;

    DROP TYPE IF EXISTS public.enum_studio_blocks_numbered_grid_rows;

    DROP TYPE IF EXISTS public.enum_studio_blocks_pill_grid_columns;

    DROP TYPE IF EXISTS public.enum_studio_blocks_pill_grid_rows;

    DROP TYPE IF EXISTS public.enum_studio_blocks_pill_grid_source;

    DROP TYPE IF EXISTS public.enum_studio_blocks_social_links_columns;

    DROP TYPE IF EXISTS public.enum_studio_blocks_social_links_links_platform;

    DROP TYPE IF EXISTS public.enum_studio_blocks_social_links_rows;
  `)
}
