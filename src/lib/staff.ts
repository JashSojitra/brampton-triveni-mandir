import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { auth, isAuthConfigured } from "./auth";
import { q } from "./db";
import { ensureSchema } from "./schema";

export type Role = "editor" | "admin" | "super_admin";

export const ROLES: { value: Role; label: string; can: string }[] = [
  { value: "editor", label: "Editor", can: "Add and edit flyers, events and classes. Can't delete or change the popup." },
  { value: "admin", label: "Admin", can: "Everything an editor can do, plus delete items and run the popup." },
  { value: "super_admin", label: "Super admin", can: "Everything, plus approving people and changing their access." },
];

const RANK: Record<Role, number> = { editor: 1, admin: 2, super_admin: 3 };

export const atLeast = (role: Role | null, min: Role) => Boolean(role && RANK[role] >= RANK[min]);

export type Me = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: Role | null;
  request: "pending" | "approved" | "declined" | null;
};

// Emails listed here become super admins the first time they sign in. Everyone else asks for access.
const superEmails = () =>
  (process.env.SUPER_ADMIN_EMAILS ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

// one lookup per request, however many components ask
export const getMe = cache(async function getMe(): Promise<Me | null> {
  if (!isAuthConfigured) return null;
  await ensureSchema();
  const session = await auth().api.getSession({ headers: await headers() });
  if (!session) return null;
  const u = session.user;
  let [row] = await q<{ role: Role | null; state: Me["request"] }>(
    `SELECT s.role, r.state FROM "user" u
     LEFT JOIN staff_roles s ON s.user_id = u.id
     LEFT JOIN access_requests r ON r.user_id = u.id
     WHERE u.id = $1`,
    [u.id],
  );
  if (!row?.role && u.emailVerified && superEmails().includes(u.email.toLowerCase())) {
    await q(`INSERT INTO staff_roles (user_id, role, granted_by) VALUES ($1,'super_admin','SUPER_ADMIN_EMAILS') ON CONFLICT DO NOTHING`, [u.id]);
    await audit({ id: u.id, name: u.name }, "Became super admin (listed in SUPER_ADMIN_EMAILS)", u.email);
    row = { role: "super_admin", state: row?.state ?? null };
  }
  return { id: u.id, name: u.name, email: u.email, image: u.image ?? null, role: row?.role ?? null, request: row?.state ?? null };
});

export class Forbidden extends Error {}

/** For server actions: the signed-in staff member, or an error if they lack the role. */
export async function requireRole(min: Role) {
  const me = await getMe();
  if (!me || !atLeast(me.role, min)) throw new Forbidden("You don't have access to do that.");
  return me;
}

export async function audit(actor: { id: string; name: string }, action: string, target = "") {
  await q(`INSERT INTO audit_log (actor_id, actor_name, action, target) VALUES ($1,$2,$3,$4)`, [actor.id, actor.name, action, target.slice(0, 300)]);
}
