import "server-only";
import { Pool } from "pg";

// One Postgres for sign-in, staff access, flyers, classes, the popup and uploaded images.
// Any provider works. Vercel's Neon integration sets DATABASE_URL (or POSTGRES_URL) for you.
const raw = process.env.DATABASE_URL ?? process.env.POSTGRES_URL ?? "";
// On Neon, always go through its connection pooler: busy festival days can start many
// server instances at once, and the pooler lets thousands share a few real connections.
const url = raw.replace(/@(ep-[a-z0-9-]+?)(?<!-pooler)\.([a-z0-9-]+\.aws\.neon\.tech)/, "@$1-pooler.$2");

export const hasDb = Boolean(url);

// Schema changes take a session lock, which the pooler can't hold, so they use a direct line.
const direct = process.env.DATABASE_URL_UNPOOLED ?? raw.replace(/-pooler(\.[a-z0-9-]+\.aws\.neon\.tech)/, "$1");

const g = globalThis as unknown as { __mandirPool?: Pool; __mandirDirect?: Pool };

/** A single direct connection, only for migrations. */
export function directPool(): Pool {
  if (!hasDb) throw new Error("DATABASE_URL is not set.");
  g.__mandirDirect ??= new Pool({
    connectionString: direct,
    max: 1,
    idleTimeoutMillis: 5_000,
    ssl: /localhost|127\.0\.0\.1/.test(direct) ? undefined : { rejectUnauthorized: false },
  });
  return g.__mandirDirect;
}

export function pool(): Pool {
  if (!hasDb) throw new Error("DATABASE_URL is not set.");
  g.__mandirPool ??= new Pool({
    connectionString: url,
    max: 3,
    idleTimeoutMillis: 10_000,
    // if the database is swamped, give up quickly and let the page fall back instead of hanging
    connectionTimeoutMillis: 8_000,
    // hosted Postgres needs TLS; a local database on this machine doesn't
    ssl: /localhost|127\.0\.0\.1/.test(url) ? undefined : { rejectUnauthorized: false },
  });
  return g.__mandirPool;
}

export async function q<T = Record<string, unknown>>(text: string, values: unknown[] = []): Promise<T[]> {
  const res = await pool().query(text, values);
  return res.rows as T[];
}
