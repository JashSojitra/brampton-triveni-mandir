import "server-only";
import { getMigrations } from "better-auth/db/migration";
import { authOptions } from "./auth";
import { directPool, pool, q } from "./db";
import { announcements, classes, events, featuredPopup, type WhatsOnItem } from "@/content/whatsOn";

// The tables set themselves up on first use, so nobody has to run a command after creating the database.
const APP_TABLES = `
CREATE TABLE IF NOT EXISTS staff_roles (
  user_id text PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('editor','admin','super_admin')),
  granted_by text,
  granted_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS access_requests (
  user_id text PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
  note text NOT NULL DEFAULT '' CHECK (length(note) <= 500),
  state text NOT NULL DEFAULT 'pending' CHECK (state IN ('pending','approved','declined')),
  created_at timestamptz NOT NULL DEFAULT now(),
  decided_by text,
  decided_at timestamptz
);
CREATE TABLE IF NOT EXISTS whats_on (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind text NOT NULL CHECK (kind IN ('event','notice','class')),
  title text NOT NULL CHECK (length(title) BETWEEN 1 AND 160),
  when_text text NOT NULL DEFAULT '',
  detail text NOT NULL DEFAULT '',
  tag text NOT NULL DEFAULT '',
  image_url text NOT NULL,
  w int NOT NULL DEFAULT 1000,
  h int NOT NULL DEFAULT 1400,
  action_label text NOT NULL DEFAULT '',
  action_href text NOT NULL DEFAULT '',
  sort int NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true,
  hide_after date,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by text
);
CREATE INDEX IF NOT EXISTS whats_on_kind_sort ON whats_on (kind, sort);
CREATE TABLE IF NOT EXISTS popups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK (length(title) BETWEEN 1 AND 160),
  when_text text NOT NULL DEFAULT '',
  detail text NOT NULL DEFAULT '',
  image_url text NOT NULL DEFAULT '',
  w int NOT NULL DEFAULT 1000,
  h int NOT NULL DEFAULT 1400,
  cta_label text NOT NULL DEFAULT '',
  cta_href text NOT NULL DEFAULT '',
  starts_on date,
  ends_on date,
  active boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by text
);
CREATE TABLE IF NOT EXISTS media (
  id text PRIMARY KEY,
  mime text NOT NULL,
  bytes bytea NOT NULL,
  w int NOT NULL,
  h int NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  created_by text
);
CREATE TABLE IF NOT EXISTS audit_log (
  id bigserial PRIMARY KEY,
  actor_id text,
  actor_name text NOT NULL DEFAULT '',
  action text NOT NULL,
  target text NOT NULL DEFAULT '',
  at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS app_meta (key text PRIMARY KEY, value text NOT NULL);
ALTER TABLE whats_on ADD COLUMN IF NOT EXISTS starts_at timestamptz;
ALTER TABLE whats_on ADD COLUMN IF NOT EXISTS ends_at timestamptz;
ALTER TABLE popups ADD COLUMN IF NOT EXISTS kind text NOT NULL DEFAULT 'event';
CREATE TABLE IF NOT EXISTS image_overrides (
  src text PRIMARY KEY,
  url text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by text
);
CREATE TABLE IF NOT EXISTS stories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9][a-z0-9-]{0,80}$'),
  title text NOT NULL CHECK (length(title) BETWEEN 1 AND 160),
  excerpt text NOT NULL DEFAULT '' CHECK (length(excerpt) <= 400),
  body text NOT NULL DEFAULT '' CHECK (length(body) <= 40000),
  cover_url text,
  cover_w int,
  cover_h int,
  photos jsonb NOT NULL DEFAULT '[]',
  festival text,
  event_date date,
  published boolean NOT NULL DEFAULT false,
  published_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by text
);
CREATE INDEX IF NOT EXISTS stories_published ON stories (published, event_date DESC);
CREATE TABLE IF NOT EXISTS knowledge (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section text NOT NULL CHECK (length(section) BETWEEN 1 AND 80),
  title text NOT NULL CHECK (length(title) BETWEEN 1 AND 160),
  body text NOT NULL DEFAULT '' CHECK (length(body) <= 4000),
  auto_key text UNIQUE,
  edited boolean NOT NULL DEFAULT false,
  enabled boolean NOT NULL DEFAULT true,
  sort int NOT NULL DEFAULT 0,
  expires_on date,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by text
);
CREATE TABLE IF NOT EXISTS gallery_albums (
  id text PRIMARY KEY,
  title text NOT NULL CHECK (length(title) BETWEEN 1 AND 200),
  event_date timestamptz,
  link text,
  photos jsonb NOT NULL DEFAULT '[]',
  source text NOT NULL DEFAULT 'instagram',
  saved_at timestamptz NOT NULL DEFAULT now(),
  saved_by text
);
CREATE INDEX IF NOT EXISTS gallery_albums_date ON gallery_albums (event_date DESC);
`;

// Bump this to swap the stored flyers for the bundled ones once (anything added in /admin is kept).
const CONTENT_VERSION = "2026-12-20";

async function seed() {
  const done = await q(`SELECT value FROM app_meta WHERE key = 'content_version'`);
  if (done[0]?.value === CONTENT_VERSION) return;
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    // two servers starting at once must not both copy the content in
    await client.query("SELECT pg_advisory_xact_lock(4207)");
    const again = await client.query(`SELECT value FROM app_meta WHERE key = 'content_version'`);
    if (again.rows[0]?.value === CONTENT_VERSION) {
      await client.query("ROLLBACK");
      return;
    }
    // replace the earlier bundled content (rows nobody has edited in /admin); keep everything staff added
    await client.query(`DELETE FROM whats_on WHERE updated_by IS NULL`);
    await client.query(`DELETE FROM popups WHERE updated_by IS NULL`);
    const rows: [string, WhatsOnItem][] = [
      ...events.map((e) => ["event", e] as [string, WhatsOnItem]),
      ...announcements.map((e) => ["notice", e] as [string, WhatsOnItem]),
      ...classes.map((e) => ["class", e] as [string, WhatsOnItem]),
    ];
    let i = 0;
    for (const [kind, it] of rows) {
      await client.query(
        `INSERT INTO whats_on (kind,title,when_text,detail,tag,image_url,w,h,action_label,action_href,sort,starts_at,ends_at,hide_after)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)`,
        [kind, it.title, it.when ?? "", it.detail ?? "", it.tag ?? "", it.image, it.w, it.h, it.action?.label ?? "", it.action?.href ?? "", (i += 10), it.startsAt ?? null, it.endsAt ?? null, it.hideAfter ?? null],
      );
    }
    const p = featuredPopup;
    await client.query(
      `INSERT INTO popups (title,when_text,detail,image_url,w,h,cta_label,cta_href,starts_on,ends_on,active)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10, NOT EXISTS (SELECT 1 FROM popups WHERE active))`,
      [p.title, p.when, p.detail, p.image, p.w, p.h, p.cta.label, p.cta.href, p.startsOn || null, p.endsOn || null],
    );
    await client.query(
      `INSERT INTO app_meta (key, value) VALUES ('content_version', $1) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
      [CONTENT_VERSION],
    );
    await client.query("COMMIT");
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
}

// Bump when the tables change. While it matches, startup is one quick query instead of a full check.
const SCHEMA_VERSION = "6";

async function migrate() {
  const ready = await q<{ s: string | null; c: string | null }>(
    `SELECT (SELECT value FROM app_meta WHERE key = 'schema_version') AS s, (SELECT value FROM app_meta WHERE key = 'content_version') AS c`,
  ).catch(() => null);
  if (ready?.[0]?.s === SCHEMA_VERSION && ready[0].c === CONTENT_VERSION) return;
  const { runMigrations } = await getMigrations(authOptions());
  const c = await directPool().connect();
  try {
    await c.query("SELECT pg_advisory_lock(4206)");
    await runMigrations();
    await c.query(APP_TABLES);
  } finally {
    await c.query("SELECT pg_advisory_unlock(4206)").catch(() => {});
    c.release();
  }
  await seed();
  await q(`INSERT INTO app_meta (key, value) VALUES ('schema_version', $1) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`, [SCHEMA_VERSION]);
}

const g = globalThis as unknown as { __mandirSchema?: Promise<void> };

export function ensureSchema() {
  g.__mandirSchema ??= migrate().catch((e) => {
    g.__mandirSchema = undefined;
    throw e;
  });
  return g.__mandirSchema;
}
