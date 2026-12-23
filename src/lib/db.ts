import "server-only";
import { Pool } from "pg";

// One Postgres for sign-in, staff access, flyers, classes, the popup and uploaded images.
// Any provider works. Vercel's Neon integration sets DATABASE_URL (or POSTGRES_URL) for you.
const raw = process.env.DATABASE_URL ?? process.env.POSTGRES_URL ?? "";
// On Neon, always go through its connection pooler: busy festival days can start many
// server instances at once, and the pooler lets thousands share a few real connections.
const url = raw.replace(/@(ep-[a-z0-9-]+?)(?<!-pooler)\.([a-z0-9-]+\.aws\.neon\.tech)/, "@$1-pooler.$2");

// On Cloudflare the database arrives through the HYPERDRIVE binding instead of DATABASE_URL.
export const hasDb = Boolean(url) || (typeof navigator !== "undefined" && navigator.userAgent === "Cloudflare-Workers");

// Schema changes take a session lock, which the pooler can't hold, so they use a direct line.
const direct = process.env.DATABASE_URL_UNPOOLED ?? raw.replace(/-pooler(\.[a-z0-9-]+\.aws\.neon\.tech)/, "$1");

const g = globalThis as unknown as { __mandirPool?: Pool; __mandirDirect?: Pool; __mandirPoolUrl?: string };

/** True when running on Cloudflare Workers rather than a normal Node server (Vercel, local). */
export const onWorkers = typeof navigator !== "undefined" && navigator.userAgent === "Cloudflare-Workers";

const tls = (u: string) => (/localhost|127\.0\.0\.1|hyperdrive\.local/.test(u) ? undefined : { rejectUnauthorized: false });

/** On Cloudflare, Hyperdrive gives a nearby, already-warm connection to the same database. */
function workersUrl(): string {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { getCloudflareContext } = require("@opennextjs/cloudflare") as typeof import("@opennextjs/cloudflare");
    const hd = (getCloudflareContext().env as { HYPERDRIVE?: { connectionString: string } }).HYPERDRIVE;
    if (hd?.connectionString) return hd.connectionString;
  } catch {}
  return url;
}

/** A single direct connection, only for migrations. */
export function directPool(): Pool {
  if (!hasDb && !onWorkers) throw new Error("DATABASE_URL is not set.");
  if (onWorkers) {
    const u = direct || workersUrl();
    return new Pool({ connectionString: u, max: 1, maxUses: 1, ssl: tls(u) });
  }
  g.__mandirDirect ??= new Pool({
    connectionString: direct || workersUrl(),
    max: 1,
    idleTimeoutMillis: 5_000,
    ssl: tls(direct || workersUrl()),
  });
  return g.__mandirDirect;
}

export function pool(): Pool {
  if (onWorkers) {
    // Workers forbid sharing a connection (or even a pool's timers) between two visitors'
    // requests, so each call gets a fresh pool whose connections are used once and closed.
    // Hyperdrive does the real pooling next door, so this stays fast.
    const u = workersUrl();
    return new Pool({ connectionString: u, max: 5, maxUses: 1, idleTimeoutMillis: 1, connectionTimeoutMillis: 8_000, ssl: tls(u) });
  }
  if (!hasDb) throw new Error("DATABASE_URL is not set.");
  g.__mandirPool ??= new Pool({
    connectionString: url,
    max: 3,
    idleTimeoutMillis: 10_000,
    // if the database is swamped, give up quickly and let the page fall back instead of hanging
    connectionTimeoutMillis: 8_000,
    // hosted Postgres needs TLS; a local database on this machine doesn't
    ssl: tls(url),
  });
  return g.__mandirPool;
}

export async function q<T = Record<string, unknown>>(text: string, values: unknown[] = []): Promise<T[]> {
  const res = await pool().query(text, values);
  return res.rows as T[];
}
