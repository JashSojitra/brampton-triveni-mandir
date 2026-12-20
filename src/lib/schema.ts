import "server-only";
import { getMigrations } from "better-auth/db/migration";
import { authOptions } from "./auth";
import { pool, q } from "./db";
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
`;

async function seed() {
  const done = await q(`SELECT 1 FROM app_meta WHERE key = 'seeded'`);
  if (done.length) return;
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    // two servers starting at once must not both copy the content in
    await client.query("SELECT pg_advisory_xact_lock(4207)");
    const again = await client.query(`SELECT 1 FROM app_meta WHERE key = 'seeded'`);
    if (again.rowCount) {
      await client.query("ROLLBACK");
      return;
    }
    const rows: [string, WhatsOnItem][] = [
      ...events.map((e) => ["event", e] as [string, WhatsOnItem]),
      ...announcements.map((e) => ["notice", e] as [string, WhatsOnItem]),
      ...classes.map((e) => ["class", e] as [string, WhatsOnItem]),
    ];
    let i = 0;
    for (const [kind, it] of rows) {
      await client.query(
        `INSERT INTO whats_on (kind,title,when_text,detail,tag,image_url,w,h,action_label,action_href,sort)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
        [kind, it.title, it.when ?? "", it.detail ?? "", it.tag ?? "", it.image, it.w, it.h, it.action?.label ?? "", it.action?.href ?? "", (i += 10)],
      );
    }
    const p = featuredPopup;
    await client.query(
      `INSERT INTO popups (title,when_text,detail,image_url,w,h,cta_label,cta_href,starts_on,ends_on,active)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,true)`,
      [p.title, p.when, p.detail, p.image, p.w, p.h, p.cta.label, p.cta.href, p.startsOn || null, p.endsOn || null],
    );
    await client.query(`INSERT INTO app_meta (key, value) VALUES ('seeded', now()::text) ON CONFLICT DO NOTHING`);
    await client.query("COMMIT");
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
}

async function migrate() {
  const { runMigrations } = await getMigrations(authOptions());
  const c = await pool().connect();
  try {
    await c.query("SELECT pg_advisory_lock(4206)");
    await runMigrations();
    await c.query(APP_TABLES);
  } finally {
    await c.query("SELECT pg_advisory_unlock(4206)").catch(() => {});
    c.release();
  }
  await seed();
}

const g = globalThis as unknown as { __mandirSchema?: Promise<void> };

export function ensureSchema() {
  g.__mandirSchema ??= migrate().catch((e) => {
    g.__mandirSchema = undefined;
    throw e;
  });
  return g.__mandirSchema;
}
