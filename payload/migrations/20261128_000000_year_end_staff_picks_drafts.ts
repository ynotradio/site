import { sql } from '@payloadcms/db-postgres';
import type { MigrateUpArgs, MigrateDownArgs } from '@payloadcms/db-postgres';

// Staff picks arrive one at a time, so each stays a draft (off the public page)
// until the editor publishes it. Earlier years' picks were already public.
const versionPickTable = (list: 'songs' | 'albums') => {
  const table = `_year_end_staff_picks_v_version_${list}`;
  return sql.raw(`
  CREATE TABLE IF NOT EXISTS "${table}" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "artist" varchar,
    "title" varchar,
    "_uuid" varchar
  );
  DO $$ BEGIN
    ALTER TABLE "${table}" ADD CONSTRAINT "${table}_parent_id_fk"
      FOREIGN KEY ("_parent_id") REFERENCES "public"."_year_end_staff_picks_v"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN null; END $$;
  CREATE INDEX IF NOT EXISTS "${table}_order_idx" ON "${table}" USING btree ("_order");
  CREATE INDEX IF NOT EXISTS "${table}_parent_id_idx" ON "${table}" USING btree ("_parent_id");`);
};

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  DO $$ BEGIN
    CREATE TYPE "public"."enum_year_end_staff_picks_status" AS ENUM('draft', 'published');
  EXCEPTION WHEN duplicate_object THEN null; END $$;
  DO $$ BEGIN
    CREATE TYPE "public"."enum__year_end_staff_picks_v_version_status" AS ENUM('draft', 'published');
  EXCEPTION WHEN duplicate_object THEN null; END $$;

  ALTER TABLE "year_end_staff_picks" ALTER COLUMN "year" DROP NOT NULL;
  ALTER TABLE "year_end_staff_picks" ALTER COLUMN "name" DROP NOT NULL;
  ALTER TABLE "year_end_staff_picks"
    ADD COLUMN IF NOT EXISTS "_status" "enum_year_end_staff_picks_status" DEFAULT 'draft';
  CREATE INDEX IF NOT EXISTS "year_end_staff_picks__status_idx" ON "year_end_staff_picks" USING btree ("_status");
  UPDATE "year_end_staff_picks" SET "_status" = 'published'
    WHERE "year" < EXTRACT(YEAR FROM now());

  CREATE TABLE IF NOT EXISTS "_year_end_staff_picks_v" (
    "id" serial PRIMARY KEY NOT NULL,
    "parent_id" integer,
    "version__order" varchar,
    "version_year" numeric,
    "version_name" varchar,
    "version_dj_id" integer,
    "version_show_name" varchar,
    "version_details" varchar,
    "version_mixcloud_urls" varchar,
    "version_updated_at" timestamp(3) with time zone,
    "version_created_at" timestamp(3) with time zone,
    "version__status" "enum__year_end_staff_picks_v_version_status" DEFAULT 'draft',
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "latest" boolean
  );
  DO $$ BEGIN
    ALTER TABLE "_year_end_staff_picks_v" ADD CONSTRAINT "_year_end_staff_picks_v_parent_id_year_end_staff_picks_id_fk"
      FOREIGN KEY ("parent_id") REFERENCES "public"."year_end_staff_picks"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN null; END $$;
  DO $$ BEGIN
    ALTER TABLE "_year_end_staff_picks_v" ADD CONSTRAINT "_year_end_staff_picks_v_version_dj_id_djs_id_fk"
      FOREIGN KEY ("version_dj_id") REFERENCES "public"."djs"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN null; END $$;
  CREATE INDEX IF NOT EXISTS "_year_end_staff_picks_v_parent_idx" ON "_year_end_staff_picks_v" USING btree ("parent_id");
  CREATE INDEX IF NOT EXISTS "_year_end_staff_picks_v_version_version__order_idx" ON "_year_end_staff_picks_v" USING btree ("version__order");
  CREATE INDEX IF NOT EXISTS "_year_end_staff_picks_v_version_version_year_idx" ON "_year_end_staff_picks_v" USING btree ("version_year");
  CREATE INDEX IF NOT EXISTS "_year_end_staff_picks_v_version_version_dj_idx" ON "_year_end_staff_picks_v" USING btree ("version_dj_id");
  CREATE INDEX IF NOT EXISTS "_year_end_staff_picks_v_version_version_updated_at_idx" ON "_year_end_staff_picks_v" USING btree ("version_updated_at");
  CREATE INDEX IF NOT EXISTS "_year_end_staff_picks_v_version_version_created_at_idx" ON "_year_end_staff_picks_v" USING btree ("version_created_at");
  CREATE INDEX IF NOT EXISTS "_year_end_staff_picks_v_version_version__status_idx" ON "_year_end_staff_picks_v" USING btree ("version__status");
  CREATE INDEX IF NOT EXISTS "_year_end_staff_picks_v_created_at_idx" ON "_year_end_staff_picks_v" USING btree ("created_at");
  CREATE INDEX IF NOT EXISTS "_year_end_staff_picks_v_updated_at_idx" ON "_year_end_staff_picks_v" USING btree ("updated_at");
  CREATE INDEX IF NOT EXISTS "_year_end_staff_picks_v_latest_idx" ON "_year_end_staff_picks_v" USING btree ("latest");`);

  await db.execute(versionPickTable('songs'));
  await db.execute(versionPickTable('albums'));

  // The admin lists a drafts collection from its versions table, so existing
  // picks need a version row or they vanish from the list.
  await db.execute(sql`
  WITH v AS (
    INSERT INTO "_year_end_staff_picks_v" (
      "parent_id", "version__order", "version_year", "version_name", "version_dj_id",
      "version_show_name", "version_details", "version_mixcloud_urls",
      "version_updated_at", "version_created_at", "version__status",
      "created_at", "updated_at", "latest")
    SELECT p."id", p."_order", p."year", p."name", p."dj_id",
      p."show_name", p."details", p."mixcloud_urls",
      p."updated_at", p."created_at", p."_status"::text::"enum__year_end_staff_picks_v_version_status",
      p."updated_at", p."updated_at", true
    FROM "year_end_staff_picks" p
    WHERE NOT EXISTS (SELECT 1 FROM "_year_end_staff_picks_v" e WHERE e."parent_id" = p."id")
    RETURNING "id", "parent_id"
  ), songs AS (
    INSERT INTO "_year_end_staff_picks_v_version_songs" ("_order", "_parent_id", "artist", "title", "_uuid")
    SELECT s."_order", v."id", s."artist", s."title", s."id"
    FROM "year_end_staff_picks_songs" s JOIN v ON v."parent_id" = s."_parent_id"
  )
  INSERT INTO "_year_end_staff_picks_v_version_albums" ("_order", "_parent_id", "artist", "title", "_uuid")
  SELECT a."_order", v."id", a."artist", a."title", a."id"
  FROM "year_end_staff_picks_albums" a JOIN v ON v."parent_id" = a."_parent_id";`);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  DROP TABLE IF EXISTS "_year_end_staff_picks_v_version_songs" CASCADE;
  DROP TABLE IF EXISTS "_year_end_staff_picks_v_version_albums" CASCADE;
  DROP TABLE IF EXISTS "_year_end_staff_picks_v" CASCADE;
  DROP INDEX IF EXISTS "year_end_staff_picks__status_idx";
  ALTER TABLE "year_end_staff_picks" DROP COLUMN IF EXISTS "_status";
  DELETE FROM "year_end_staff_picks" WHERE "year" IS NULL OR "name" IS NULL;
  ALTER TABLE "year_end_staff_picks" ALTER COLUMN "year" SET NOT NULL;
  ALTER TABLE "year_end_staff_picks" ALTER COLUMN "name" SET NOT NULL;
  DROP TYPE IF EXISTS "public"."enum_year_end_staff_picks_status";
  DROP TYPE IF EXISTS "public"."enum__year_end_staff_picks_v_version_status";`);
}
