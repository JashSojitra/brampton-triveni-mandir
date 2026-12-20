import "server-only";
import { q } from "./db";
import { DATE_SQL, type ItemRow, type Kind, type PopupRow } from "./content";
import type { Role } from "./staff";

export const listItems = (kind: Kind) =>
  q<ItemRow>(`SELECT *, ${DATE_SQL} FROM whats_on WHERE kind = $1 ORDER BY (starts_at IS NULL), starts_at, sort, updated_at DESC`, [kind]);

export const getItem = async (id: string) =>
  /^[0-9a-f-]{36}$/i.test(id) ? (await q<ItemRow>(`SELECT *, ${DATE_SQL} FROM whats_on WHERE id = $1`, [id]))[0] ?? null : null;

export const listPopups = () =>
  q<PopupRow>(
    `SELECT *, to_char(starts_on,'YYYY-MM-DD') AS starts_on, to_char(ends_on,'YYYY-MM-DD') AS ends_on
     FROM popups ORDER BY active DESC, updated_at DESC`,
  );

export type StaffRow = { id: string; name: string; email: string; image: string | null; role: Role; granted_at: string };
export const listStaff = () =>
  q<StaffRow>(
    `SELECT u.id, u.name, u.email, u.image, s.role, s.granted_at::text FROM staff_roles s JOIN "user" u ON u.id = s.user_id
     ORDER BY CASE s.role WHEN 'super_admin' THEN 0 WHEN 'admin' THEN 1 ELSE 2 END, u.name`,
  );

export type RequestRow = { id: string; name: string; email: string; image: string | null; note: string; created_at: string };
export const listRequests = () =>
  q<RequestRow>(
    `SELECT u.id, u.name, u.email, u.image, r.note, r.created_at::text FROM access_requests r JOIN "user" u ON u.id = r.user_id
     WHERE r.state = 'pending' AND NOT EXISTS (SELECT 1 FROM staff_roles s WHERE s.user_id = r.user_id)
     ORDER BY r.created_at`,
  );

export type AuditRow = { id: string; actor_name: string; action: string; target: string; at: string };
export const listAudit = (limit = 80) =>
  q<AuditRow>(`SELECT id::text, actor_name, action, target, at::text FROM audit_log ORDER BY at DESC LIMIT $1`, [limit]);

export const counts = async () => {
  const [c] = await q<{ events: number; notices: number; classes: number; hidden: number; requests: number }>(
    `SELECT
       count(*) FILTER (WHERE kind='event' AND visible)::int AS events,
       count(*) FILTER (WHERE kind='notice' AND visible)::int AS notices,
       count(*) FILTER (WHERE kind='class' AND visible)::int AS classes,
       count(*) FILTER (WHERE NOT visible)::int AS hidden,
       (SELECT count(*)::int FROM access_requests r WHERE r.state='pending' AND NOT EXISTS (SELECT 1 FROM staff_roles s WHERE s.user_id=r.user_id)) AS requests
     FROM whats_on`,
  );
  return c;
};
