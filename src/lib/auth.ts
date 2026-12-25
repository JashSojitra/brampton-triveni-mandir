import "server-only";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { hasDb, pool } from "./db";

// Sign-in is Google only, so the mandir never stores or resets a password.
export const isAuthConfigured = Boolean(
  hasDb && process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && process.env.BETTER_AUTH_SECRET,
);

function baseURL() {
  if (process.env.BETTER_AUTH_URL) return process.env.BETTER_AUTH_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}

export function authOptions() {
  return {
    appName: "Brampton Triveni Mandir",
    baseURL: baseURL(),
    // both addresses work while the domain moves (and the vercel.app one stays as a backup)
    trustedOrigins: ["https://bramptontrivenimandir.com", "https://www.bramptontrivenimandir.com", "https://brampton-triveni-mandir.vercel.app"],
    secret: process.env.BETTER_AUTH_SECRET,
    database: pool(),
    socialProviders: {
      google: {
        clientId: process.env.GOOGLE_CLIENT_ID ?? "",
        clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
        prompt: "select_account" as const,
      },
    },
    account: { accountLinking: { enabled: false } },
    // the signed session cookie is trusted for 5 minutes, so most clicks skip the session lookup
    session: { expiresIn: 60 * 60 * 24 * 14, updateAge: 60 * 60 * 24, cookieCache: { enabled: true, maxAge: 5 * 60 } },
    advanced: { cookiePrefix: "mandir" },
    plugins: [nextCookies()],
  };
}

function create() {
  if (!isAuthConfigured) throw new Error("Google sign-in is not configured.");
  return betterAuth(authOptions());
}

const g = globalThis as unknown as { __mandirAuth?: ReturnType<typeof create> };

export function auth() {
  g.__mandirAuth ??= create();
  return g.__mandirAuth;
}
