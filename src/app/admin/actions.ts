"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { pool, q } from "@/lib/db";
import { audit, requireRole, getMe, ROLES, type Role } from "@/lib/staff";
import type { Kind } from "@/lib/content";
import { cleanTimers } from "@/content/timers";
import { cleanTv } from "@/content/tv";
import { isImageSlot } from "@/content/images";
import { syncKnowledge, SECTIONS } from "@/lib/knowledge";

// keep the AI knowledge in step with the site; never let it block a save
async function refreshKnowledge() {
  try {
    await syncKnowledge();
  } catch (e) {
    console.error("knowledge sync failed", e);
  }
}

export type Result = { ok: true; message: string } | { ok: false; message: string };

const KINDS: Kind[] = ["event", "notice", "class"];
const KIND_NAME: Record<Kind, string> = { event: "event", notice: "notice", class: "class" };
const str = (f: FormData, k: string, max: number) => String(f.get(k) ?? "").trim().slice(0, max);
const date = (v: string) => (/^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null);
// a "YYYY-MM-DDTHH:MM" from a datetime box, read as Toronto time
const local = (v: string) => (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v) ? v : null);

// Links must go somewhere sensible: a page on this site, a web address, an email or a phone number.
function safeHref(v: string) {
  if (!v) return "";
  if (v.startsWith("/") && !v.startsWith("//")) return v;
  if (/^(https:\/\/|mailto:|tel:)/i.test(v) && !/[\s<>"]/.test(v)) return v;
  return null;
}
function safeImage(v: string) {
  if (v.startsWith("/media/") || v.startsWith("/img/")) return v;
  if (/^https:\/\/[^\s<>"]+$/i.test(v)) return v;
  return null;
}

async function wrap(fn: () => Promise<string>): Promise<Result> {
  try {
    return { ok: true, message: await fn() };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "Something went wrong." };
  }
}

/* ---------------- flyers, events, classes ---------------- */

export async function saveItem(_: Result | null, f: FormData): Promise<Result> {
  return wrap(async () => {
    const me = await requireRole("editor");
    const id = str(f, "id", 64);
    const kind = str(f, "kind", 10) as Kind;
    if (!KINDS.includes(kind)) throw new Error("Pick events, notices or classes.");
    const title = str(f, "title", 160);
    if (!title) throw new Error("Add a title.");
    const image = safeImage(str(f, "image", 1000));
    if (!image) throw new Error("Upload a flyer image.");
    const w = Number(f.get("w")) || 1000;
    const h = Number(f.get("h")) || 1400;
    const label = str(f, "action_label", 60);
    const href = safeHref(str(f, "action_href", 1000));
    if (href === null) throw new Error("The button link must be a page on this site, an https:// address, an email or a phone number.");
    if (Boolean(label) !== Boolean(href)) throw new Error("A button needs both its text and its link, or neither.");
    const starts = local(str(f, "starts_local", 16));
    const ends = local(str(f, "ends_local", 16));
    if (ends && !starts) throw new Error("Add a start time, or clear the end time.");
    if (starts && ends && ends <= starts) throw new Error("The end time must be after the start time.");
    let hideAfter = date(str(f, "hide_after", 10));
    if (!hideAfter && kind !== "class" && starts) hideAfter = (ends ?? starts).slice(0, 10);
    const vals = [kind, title, str(f, "when", 120), str(f, "detail", 1200), str(f, "tag", 30), image, w, h, label, href, f.get("visible") === "on", hideAfter, me.id, starts, ends];
    const TS = `($14::timestamp AT TIME ZONE 'America/Toronto')`;
    const TE = `COALESCE($15::timestamp, $14::timestamp + interval '2 hours') AT TIME ZONE 'America/Toronto'`;
    if (id) {
      const r = await q(
        `UPDATE whats_on SET kind=$1,title=$2,when_text=$3,detail=$4,tag=$5,image_url=$6,w=$7,h=$8,action_label=$9,action_href=$10,visible=$11,hide_after=$12,updated_by=$13,
           starts_at=${TS}, ends_at=CASE WHEN $14::timestamp IS NULL THEN NULL ELSE ${TE} END, updated_at=now()
         WHERE id=$16 RETURNING id`,
        [...vals, id],
      );
      if (!r.length) throw new Error("That item was deleted by someone else.");
      await audit(me, `Edited ${KIND_NAME[kind]}`, title);
    } else {
      await q(
        `INSERT INTO whats_on (kind,title,when_text,detail,tag,image_url,w,h,action_label,action_href,visible,hide_after,updated_by,starts_at,ends_at,sort)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,${TS},CASE WHEN $14::timestamp IS NULL THEN NULL ELSE ${TE} END,(SELECT COALESCE(MIN(sort),10)-10 FROM whats_on WHERE kind=$1))`,
        vals,
      );
      await audit(me, `Added ${KIND_NAME[kind]}`, title);
    }
    updateTag("whats-on");
    await refreshKnowledge();
    return id ? "Saved. The site shows the change now." : "Added to the top of the list. It's live on the site.";
  });
}

export async function setVisible(id: string, visible: boolean): Promise<Result> {
  return wrap(async () => {
    const me = await requireRole("editor");
    const [r] = await q<{ title: string }>(`UPDATE whats_on SET visible=$2, updated_at=now(), updated_by=$3 WHERE id=$1 RETURNING title`, [id, visible, me.id]);
    if (!r) throw new Error("That item no longer exists.");
    await audit(me, visible ? "Showed" : "Hid", r.title);
    updateTag("whats-on");
    await refreshKnowledge();
    return visible ? `“${r.title}” is showing on the site.` : `“${r.title}” is hidden from the site.`;
  });
}

export async function move(id: string, dir: -1 | 1): Promise<Result> {
  return wrap(async () => {
    const me = await requireRole("editor");
    const client = await pool().connect();
    try {
      await client.query("BEGIN");
      const { rows: [cur] } = await client.query(`SELECT kind FROM whats_on WHERE id=$1`, [id]);
      if (!cur) throw new Error("That item no longer exists.");
      const { rows } = await client.query<{ id: string }>(`SELECT id FROM whats_on WHERE kind=$1 ORDER BY sort, updated_at DESC FOR UPDATE`, [cur.kind]);
      const ids = rows.map((r) => r.id);
      const i = ids.indexOf(id);
      const j = i + dir;
      if (j >= 0 && j < ids.length) [ids[i], ids[j]] = [ids[j], ids[i]];
      for (let k = 0; k < ids.length; k++) await client.query(`UPDATE whats_on SET sort=$2 WHERE id=$1`, [ids[k], (k + 1) * 10]);
      await client.query("COMMIT");
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    } finally {
      client.release();
    }
    updateTag("whats-on");
    await refreshKnowledge();
    void me;
    return "Order updated.";
  });
}

export async function deleteItem(id: string): Promise<Result> {
  return wrap(async () => {
    const me = await requireRole("admin");
    const [r] = await q<{ title: string }>(`DELETE FROM whats_on WHERE id=$1 RETURNING title`, [id]);
    if (!r) throw new Error("That item was already deleted.");
    await audit(me, "Deleted", r.title);
    updateTag("whats-on");
    await refreshKnowledge();
    return `Deleted “${r.title}”.`;
  });
}

/* ---------------- popup ---------------- */

export async function savePopup(_: Result | null, f: FormData): Promise<Result> {
  return wrap(async () => {
    const me = await requireRole("admin");
    const id = str(f, "id", 64);
    const kind = str(f, "kind", 20) === "announcement" ? "announcement" : "event";
    const title = str(f, "title", 160);
    if (!title) throw new Error("Add a title.");
    const image = str(f, "image", 1000);
    if (image && !safeImage(image)) throw new Error("Upload the flyer again.");
    // announcements carry no button; events get a Register button when a link is given
    const href = kind === "event" ? safeHref(str(f, "cta_href", 1000)) : "";
    if (href === null) throw new Error("The registration link must start with https:// (paste the Google Form link).");
    const label = href ? str(f, "cta_label", 60) || "Register now" : "";
    const starts = date(str(f, "starts_on", 10));
    const ends = date(str(f, "ends_on", 10));
    if (starts && ends && starts > ends) throw new Error("The last day must be on or after the first day.");
    const active = f.get("active") === "on";
    const vals = [title, str(f, "when", 120), str(f, "detail", 800), image, Number(f.get("w")) || 1000, Number(f.get("h")) || 1400, label, href, starts, ends, active, me.id, kind];
    const client = await pool().connect();
    try {
      await client.query("BEGIN");
      // only one popup runs at a time
      if (active) await client.query(`UPDATE popups SET active=false WHERE active AND id::text <> $1`, [id || ""]);
      if (id) {
        const r = await client.query(
          `UPDATE popups SET title=$1,when_text=$2,detail=$3,image_url=$4,w=$5,h=$6,cta_label=$7,cta_href=$8,starts_on=$9,ends_on=$10,active=$11,updated_by=$12,kind=$13,updated_at=now() WHERE id=$14`,
          [...vals, id],
        );
        if (!r.rowCount) throw new Error("That popup was deleted by someone else.");
      } else {
        await client.query(
          `INSERT INTO popups (title,when_text,detail,image_url,w,h,cta_label,cta_href,starts_on,ends_on,active,updated_by,kind) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
          vals,
        );
      }
      await client.query("COMMIT");
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    } finally {
      client.release();
    }
    await audit(me, active ? "Turned on the popup" : "Saved the popup (off)", title);
    updateTag("popup");
    return active ? "Saved. Visitors will see this popup." : "Saved. The popup is off.";
  });
}

export async function deletePopup(id: string): Promise<Result> {
  return wrap(async () => {
    const me = await requireRole("admin");
    const [r] = await q<{ title: string }>(`DELETE FROM popups WHERE id=$1 RETURNING title`, [id]);
    if (!r) throw new Error("Already deleted.");
    await audit(me, "Deleted popup", r.title);
    updateTag("popup");
    return `Deleted “${r.title}”.`;
  });
}

/* ---------------- timers ---------------- */

export async function saveTimers(raw: unknown): Promise<Result> {
  return wrap(async () => {
    const me = await requireRole("admin");
    const clean = cleanTimers(raw);
    await q(`INSERT INTO app_meta (key, value) VALUES ('timers', $1) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`, [JSON.stringify(clean)]);
    await audit(me, "Updated the timers", `${clean.aarti.length} aartis, ${clean.weekly.filter((w) => w.on).length} weekly programs`);
    updateTag("timers");
    await refreshKnowledge();
    return "Saved. The clocks on the site use the new times now.";
  });
}

/* ---------------- mandir TVs ---------------- */

export async function saveTv(raw: unknown): Promise<Result> {
  return wrap(async () => {
    const me = await requireRole("editor");
    const clean = cleanTv(raw);
    await q(`INSERT INTO app_meta (key, value) VALUES ('tv', $1) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`, [JSON.stringify(clean)]);
    await audit(me, "Updated the TV slideshow", `${clean.flyers.length} flyers`);
    updateTag("tv");
    return "Saved. The TVs pick it up within five minutes.";
  });
}

/* ---------------- stories ---------------- */

const MEDIA = /^\/media\/[\w-]+\.(webp|jpg|png)$/;
const storySlug = (t: string) =>
  t.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70) || "story";

export async function saveStory(_: Result | null, f: FormData): Promise<Result & { id?: string }> {
  let savedId: string | undefined;
  const r = await wrap(async () => {
    const me = await requireRole("editor");
    const id = str(f, "id", 64);
    const title = str(f, "title", 160);
    if (!title) throw new Error("Add a title.");
    let slug = storySlug(str(f, "slug", 80) || title);
    const excerpt = str(f, "excerpt", 400);
    const body = String(f.get("body") ?? "").trim().slice(0, 40000);
    const festival = str(f, "festival", 60) || null;
    const eventDate = date(str(f, "event_date", 10));
    const cover = str(f, "cover", 200);
    if (cover && !MEDIA.test(cover) && !cover.startsWith("/img/")) throw new Error("Upload the cover photo again.");
    const w = Number(f.get("w")) || null;
    const h = Number(f.get("h")) || null;
    let photos: { url: string; w: number; h: number; caption?: string }[] = [];
    try {
      photos = (JSON.parse(String(f.get("photos") ?? "[]")) as typeof photos)
        .filter((p) => MEDIA.test(p.url))
        .slice(0, 60)
        .map((p) => ({ url: p.url, w: Number(p.w) || 1600, h: Number(p.h) || 1200, caption: String(p.caption ?? "").slice(0, 200) || undefined }));
    } catch {}
    const published = f.get("published") === "on";
    // keep slugs unique by adding a number
    const taken = await q<{ slug: string }>(`SELECT slug FROM stories WHERE slug LIKE $1 AND id::text <> $2`, [`${slug}%`, id || "-"]);
    if (taken.some((t) => t.slug === slug)) {
      let n = 2;
      while (taken.some((t) => t.slug === `${slug}-${n}`)) n++;
      slug = `${slug}-${n}`;
    }
    const vals = [slug, title, excerpt, body, cover || null, cover ? w : null, cover ? h : null, JSON.stringify(photos), festival, eventDate, published, me.id];
    if (id) {
      const [row] = await q<{ id: string }>(
        `UPDATE stories SET slug=$1, title=$2, excerpt=$3, body=$4, cover_url=$5, cover_w=$6, cover_h=$7, photos=$8::jsonb, festival=$9, event_date=$10,
           published=$11, published_at = CASE WHEN $11 AND NOT published THEN now() ELSE published_at END, updated_by=$12, updated_at=now()
         WHERE id=$13 RETURNING id`,
        [...vals, id],
      );
      if (!row) throw new Error("That story was deleted by someone else.");
      savedId = row.id;
    } else {
      const [row] = await q<{ id: string }>(
        `INSERT INTO stories (slug, title, excerpt, body, cover_url, cover_w, cover_h, photos, festival, event_date, published, published_at, updated_by)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9,$10,$11, CASE WHEN $11 THEN now() END, $12) RETURNING id`,
        vals,
      );
      savedId = row.id;
    }
    await audit(me, id ? "Edited a story" : "Added a story", title);
    updateTag("stories");
    await refreshKnowledge();
    return published ? "Saved and published." : "Saved as a draft. It's not on the site until you publish it.";
  });
  return { ...r, id: savedId };
}

export async function deleteStory(id: string): Promise<Result> {
  return wrap(async () => {
    const me = await requireRole("admin");
    const [r] = await q<{ title: string }>(`DELETE FROM stories WHERE id=$1 RETURNING title`, [id]);
    if (!r) throw new Error("That story is already gone.");
    await audit(me, "Deleted a story", r.title);
    updateTag("stories");
    await refreshKnowledge();
    return `Deleted “${r.title}”.`;
  });
}

/* ---------------- site images ---------------- */

export async function setSiteImage(src: string, url: string): Promise<Result> {
  return wrap(async () => {
    const me = await requireRole("admin");
    if (!isImageSlot(src)) throw new Error("That image isn't on the list.");
    if (!/^\/media\/[\w-]+\.(webp|jpg|png)$/.test(url)) throw new Error("Upload the new image first.");
    await q(
      `INSERT INTO image_overrides (src, url, updated_by) VALUES ($1,$2,$3)
       ON CONFLICT (src) DO UPDATE SET url = EXCLUDED.url, updated_by = EXCLUDED.updated_by, updated_at = now()`,
      [src, url, me.id],
    );
    await audit(me, "Replaced a site image", src.replace("/img/", ""));
    updateTag("images");
    refresh();
    return "Replaced. The site shows the new image now.";
  });
}

export async function resetSiteImage(src: string): Promise<Result> {
  return wrap(async () => {
    const me = await requireRole("admin");
    const r = await q(`DELETE FROM image_overrides WHERE src = $1 RETURNING src`, [src]);
    if (!r.length) return "It's already the original.";
    await audit(me, "Put back an original site image", src.replace("/img/", ""));
    updateTag("images");
    refresh();
    return "The original image is back.";
  });
}

/* ---------------- AI knowledge ---------------- */

export async function saveKnowledge(_: Result | null, f: FormData): Promise<Result> {
  return wrap(async () => {
    const me = await requireRole("admin");
    const id = str(f, "id", 64);
    const section = str(f, "section", 80) || "Questions and answers";
    const title = str(f, "title", 160);
    const body = String(f.get("body") ?? "").trim().slice(0, 4000);
    if (!title) throw new Error("Add a title or question.");
    if (!body) throw new Error("Add the answer or facts.");
    if (id) {
      const r = await q(
        `UPDATE knowledge SET section=$1, title=$2, body=$3, edited = (auto_key IS NOT NULL), updated_by=$4, updated_at=now() WHERE id=$5 RETURNING id`,
        [section, title, body, me.id, id],
      );
      if (!r.length) throw new Error("That entry was deleted by someone else.");
      await audit(me, "Edited AI knowledge", title);
    refresh();
      return "Saved. The assistant uses this from now on.";
    }
    await q(`INSERT INTO knowledge (section, title, body, sort, updated_by) VALUES ($1,$2,$3,$4,$5)`, [
      section, title, body, ((SECTIONS as readonly string[]).indexOf(section) + 1 || SECTIONS.length) * 1000 + 900, me.id,
    ]);
    await audit(me, "Added AI knowledge", title);
    refresh();
    return "Added. The assistant uses this from now on.";
  });
}

export async function toggleKnowledge(id: string, enabled: boolean): Promise<Result> {
  return wrap(async () => {
    const me = await requireRole("admin");
    const [r] = await q<{ title: string }>(`UPDATE knowledge SET enabled=$1, updated_at=now() WHERE id=$2 RETURNING title`, [enabled, id]);
    if (!r) throw new Error("That entry is gone.");
    await audit(me, enabled ? "Switched on AI knowledge" : "Switched off AI knowledge", r.title);
    refresh();
    return enabled ? "Switched on." : "Switched off. The assistant won't use it.";
  });
}

export async function deleteKnowledge(id: string): Promise<Result> {
  return wrap(async () => {
    const me = await requireRole("admin");
    const [r] = await q<{ title: string }>(`DELETE FROM knowledge WHERE id=$1 AND auto_key IS NULL RETURNING title`, [id]);
    if (!r) throw new Error("Automatic entries can't be deleted. Switch it off instead.");
    await audit(me, "Deleted AI knowledge", r.title);
    refresh();
    return `Deleted “${r.title}”.`;
  });
}

/** Undo an admin's edit, so the entry follows the site again. */
export async function resetKnowledge(id: string): Promise<Result> {
  return wrap(async () => {
    const me = await requireRole("admin");
    const [r] = await q<{ title: string }>(`UPDATE knowledge SET edited=false WHERE id=$1 AND auto_key IS NOT NULL RETURNING title`, [id]);
    if (!r) throw new Error("That entry is gone.");
    await syncKnowledge();
    await audit(me, "Put AI knowledge back to automatic", r.title);
    refresh();
    return "Back to automatic. It updates with the site again.";
  });
}

export async function rebuildKnowledge(): Promise<Result> {
  return wrap(async () => {
    const me = await requireRole("admin");
    const keys = await syncKnowledge();
    await audit(me, "Refreshed AI knowledge from the site");
    refresh();
    return `Up to date: ${keys.length} automatic entries checked.`;
  });
}

/* ---------------- access ---------------- */

export async function requestAccess(_: Result | null, f: FormData): Promise<Result> {
  return wrap(async () => {
    const me = await getMe();
    if (!me) throw new Error("Sign in first.");
    if (me.role) return "You already have access.";
    await q(
      `INSERT INTO access_requests (user_id, note) VALUES ($1,$2)
       ON CONFLICT (user_id) DO UPDATE SET note=EXCLUDED.note, state='pending', created_at=now(), decided_by=NULL, decided_at=NULL`,
      [me.id, str(f, "note", 500)],
    );
    await audit(me, "Asked for access", me.email);
    return "Request sent. A super admin will approve it.";
  });
}

const isRole = (v: string): v is Role => ROLES.some((r) => r.value === v);

async function keepOneSuper(userId: string, next: Role | null) {
  const [cur] = await q<{ role: Role }>(`SELECT role FROM staff_roles WHERE user_id=$1`, [userId]);
  if (cur?.role === "super_admin" && next !== "super_admin") {
    const [{ n }] = await q<{ n: number }>(`SELECT count(*)::int AS n FROM staff_roles WHERE role='super_admin'`);
    if (n <= 1) throw new Error("Keep at least one super admin. Make someone else a super admin first.");
  }
}

export async function decideRequest(userId: string, role: string | null): Promise<Result> {
  return wrap(async () => {
    const me = await requireRole("super_admin");
    if (role !== null && !isRole(role)) throw new Error("Pick a role.");
    const [u] = await q<{ name: string; email: string }>(`SELECT name, email FROM "user" WHERE id=$1`, [userId]);
    if (!u) throw new Error("That account no longer exists.");
    if (role) {
      await q(`INSERT INTO staff_roles (user_id, role, granted_by) VALUES ($1,$2,$3) ON CONFLICT (user_id) DO UPDATE SET role=EXCLUDED.role, granted_by=EXCLUDED.granted_by, granted_at=now()`, [userId, role, me.id]);
    }
    await q(`UPDATE access_requests SET state=$2, decided_by=$3, decided_at=now() WHERE user_id=$1`, [userId, role ? "approved" : "declined", me.id]);
    await audit(me, role ? `Approved as ${ROLES.find((r) => r.value === role)!.label}` : "Declined access", `${u.name} (${u.email})`);
    updateTag("staff");
    return role ? `${u.name} can now sign in as ${ROLES.find((r) => r.value === role)!.label.toLowerCase()}.` : `Declined ${u.name}.`;
  });
}

/** Grant, change or remove access by account ID, the way the ImmXrsive dashboard does. */
export async function setRole(_: Result | null, f: FormData): Promise<Result> {
  return wrap(async () => {
    const me = await requireRole("super_admin");
    const userId = str(f, "user_id", 100);
    const raw = str(f, "role", 20);
    const role = raw === "none" ? null : raw;
    if (role !== null && !isRole(role)) throw new Error("Pick a role.");
    const [u] = await q<{ name: string; email: string }>(`SELECT name, email FROM "user" WHERE id=$1`, [userId]);
    if (!u) throw new Error("No account has that ID. Ask them to sign in once, then copy the ID shown on their screen.");
    await keepOneSuper(userId, role);
    if (role) {
      await q(`INSERT INTO staff_roles (user_id, role, granted_by) VALUES ($1,$2,$3) ON CONFLICT (user_id) DO UPDATE SET role=EXCLUDED.role, granted_by=EXCLUDED.granted_by, granted_at=now()`, [userId, role, me.id]);
      await q(`UPDATE access_requests SET state='approved', decided_by=$2, decided_at=now() WHERE user_id=$1 AND state='pending'`, [userId, me.id]);
    } else {
      await q(`DELETE FROM staff_roles WHERE user_id=$1`, [userId]);
      await q(`DELETE FROM session WHERE "userId"=$1`, [userId]);
    }
    await audit(me, role ? `Set access to ${ROLES.find((r) => r.value === role)!.label}` : "Removed access", `${u.name} (${u.email})`);
    updateTag("staff");
    return role ? `${u.name} is now ${ROLES.find((r) => r.value === role)!.label.toLowerCase()}.` : `Removed ${u.name}'s access and signed them out.`;
  });
}

export async function signOutAction() {
  const { auth } = await import("@/lib/auth");
  const { headers } = await import("next/headers");
  await auth().api.signOut({ headers: await headers() });
  redirect("/admin/sign-in");
}

/* ---------------- gallery ---------------- */

export async function setGalleryHidden(id: string, hide: boolean): Promise<Result> {
  return wrap(async () => {
    const me = await requireRole("editor");
    if (!/^[a-z]+-[\w-]{1,80}$/i.test(id)) throw new Error("That album wasn't found.");
    const [row] = await q<{ value: string }>(`SELECT value FROM app_meta WHERE key = 'gallery_hidden'`);
    const current: string[] = row ? JSON.parse(row.value) : [];
    const next = hide ? [...new Set([...current, id])] : current.filter((x) => x !== id);
    await q(`INSERT INTO app_meta (key, value) VALUES ('gallery_hidden', $1) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`, [JSON.stringify(next.slice(-500))]);
    await audit(me, hide ? "gallery.hide" : "gallery.show", id);
    updateTag("gallery");
    return hide ? "Hidden from the gallery." : "Back on the gallery.";
  });
}

export async function resetInstagramReminder(): Promise<Result> {
  return wrap(async () => {
    const me = await requireRole("admin");
    const { REMINDER_DAYS } = await import("@/lib/instagram");
    const due = new Date(Date.now() + REMINDER_DAYS * 86_400_000).toISOString().slice(0, 10);
    await q(`INSERT INTO app_meta (key, value) VALUES ('ig_reminder', $1) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`, [due]);
    await audit(me, "gallery.reminder_reset", due);
    refresh();
    return `Reset. Next check on ${due}.`;
  });
}

export async function saveInstagramAlbum(id: string): Promise<Result> {
  return wrap(async () => {
    const me = await requireRole("editor");
    const { saveInstagramPost } = await import("@/lib/gallery-archive");
    const r = await saveInstagramPost(id, me.name);
    await audit(me, "gallery.save", `ig-${id}`);
    updateTag("gallery-source");
    updateTag("gallery");
    return `Saved "${r.title}" (${r.photos} photos).`;
  });
}

export async function loadInstagramPage(after?: string) {
  await requireRole("editor");
  const { listInstagramPosts } = await import("@/lib/gallery-archive");
  try {
    return { ok: true as const, ...(await listInstagramPosts(after)) };
  } catch (e) {
    return { ok: false as const, message: e instanceof Error ? e.message : "Couldn't reach Instagram.", posts: [], next: null };
  }
}

export async function renameGalleryAlbum(id: string, title: string): Promise<Result> {
  return wrap(async () => {
    const me = await requireRole("editor");
    if (!title.trim()) throw new Error("Add a title.");
    const { renameSavedAlbum } = await import("@/lib/gallery-archive");
    await renameSavedAlbum(id, title);
    await audit(me, "gallery.rename", id);
    updateTag("gallery-source");
    updateTag("gallery");
    return "Renamed.";
  });
}
