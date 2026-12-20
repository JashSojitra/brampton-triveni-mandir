import "server-only";
import { Pool } from "pg";

// One Postgres for sign-in, staff access, flyers, classes, the popup and uploaded images.
// Any provider works. Vercel's Neon integration sets DATABASE_URL (or POSTGRES_URL) for you.
const url = process.env.DATABASE_URL ?? process.env.POSTGRES_URL ?? "";

export const hasDb = Boolean(url);

const g = globalThis as unknown as { __mandirPool?: Pool };

export function pool(): Pool {
  if (!hasDb) throw new Error("DATABASE_URL is not set.");
  g.__mandirPool ??= new Pool({
    connectionString: url,
    max: 5,
    idleTimeoutMillis: 10_000,
    // hosted Postgres needs TLS; a local database on this machine doesn't
    ssl: /localhost|127\.0\.0\.1/.test(url) ? undefined : { rejectUnauthorized: false },
  });
  return g.__mandirPool;
}

export async function q<T = Record<string, unknown>>(text: string, values: unknown[] = []): Promise<T[]> {
  const res = await pool().query(text, values);
  return res.rows as T[];
}
