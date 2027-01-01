import { redirect } from "next/navigation";
import { isAuthConfigured } from "@/lib/auth";
import { hasDb } from "@/lib/db";
import { counts } from "@/lib/admin-data";
import { atLeast, getMe, ROLES, type Me, type Role } from "@/lib/staff";
import { StaffMark } from "@/components/StaffShortcut";
import SideNav from "./SideNav";
import RequestAccess from "./RequestAccess";
import { card, h1 } from "./ui";

export function SetupNeeded() {
  const missing = [
    !hasDb && "DATABASE_URL",
    !process.env.GOOGLE_CLIENT_ID && "GOOGLE_CLIENT_ID",
    !process.env.GOOGLE_CLIENT_SECRET && "GOOGLE_CLIENT_SECRET",
    !process.env.BETTER_AUTH_SECRET && "BETTER_AUTH_SECRET",
  ].filter(Boolean) as string[];
  return (
    <div className="mx-auto max-w-xl px-5 py-20">
      <h1 className={h1}>The dashboard isn&apos;t connected yet</h1>
      <p className="mt-4 text-ink/75">The public site is working with its built-in content. To turn on sign-in and editing, add these settings in Vercel, then redeploy:</p>
      <ul className="mt-5 flex flex-wrap gap-2">
        {missing.map((m) => (
          <li key={m}>
            <code className="rounded-lg bg-white px-2.5 py-1 text-sm ring-1 ring-ink/10">{m}</code>
          </li>
        ))}
      </ul>
      <p className="mt-5 text-ink/75">Step-by-step instructions are in docs/ADMIN.md in the repo.</p>
    </div>
  );
}

const NAV = [
  { href: "/admin", label: "Overview", icon: "home", min: "editor" },
  { href: "/admin/events", label: "Events and notices", icon: "events", min: "editor" },
  { href: "/admin/classes", label: "Classes", icon: "classes", min: "editor" },
  { href: "/admin/stories", label: "Stories", icon: "stories", min: "editor" },
  { href: "/admin/gallery", label: "Gallery", icon: "gallery", min: "editor" },
  { href: "/admin/tv", label: "Mandir TVs", icon: "tv", min: "editor" },
  { href: "/admin/popup", label: "Popup", icon: "popup", min: "admin" },
  { href: "/admin/timers", label: "Timers", icon: "timers", min: "admin" },
  { href: "/admin/images", label: "Site images", icon: "images", min: "admin" },
  { href: "/admin/knowledge", label: "AI knowledge", icon: "knowledge", min: "admin" },
  { href: "/admin/access", label: "People and access", icon: "access", min: "super_admin" },
  { href: "/admin/activity", label: "Activity", icon: "activity", min: "editor" },
] as const;

/**
 * The dashboard frame: signs people in, sends anyone without access to the request screen, and draws the
 * sidebar. It lives in the layout, so clicking between pages only reloads the content area.
 */
export async function Shell({ children }: { children: React.ReactNode }) {
  if (!isAuthConfigured) return <SetupNeeded />;
  const me = await getMe();
  if (!me) redirect("/admin/sign-in");
  if (!me.role) return <RequestAccess me={me} />;
  const c = me.role === "super_admin" ? await counts() : null;
  const items = NAV.filter((n) => atLeast(me.role, n.min)).map((n) => ({
    href: n.href,
    label: n.label,
    icon: n.icon,
    badge: n.href === "/admin/access" ? (c?.requests ?? 0) : 0,
  }));
  const roleLabel = ROLES.find((r) => r.value === me.role)!.label;
  return (
    <Frame nav={<SideNav items={items} me={{ name: me.name, email: me.email, image: me.image, roleLabel }} />}>
      <StaffMark />
      {children}
    </Frame>
  );
}

function Frame({ nav, children }: { nav: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="min-h-svh bg-sand/60 lg:flex">
      {nav}
      <div className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:px-12 lg:py-12">
        <div className="mx-auto max-w-6xl">{children}</div>
      </div>
    </div>
  );
}

/** Shown for a moment on the very first load, before the session is read. */
export function ShellLoading() {
  return (
    <Frame nav={<aside className="sticky top-0 hidden h-svh w-64 shrink-0 bg-night lg:block" aria-hidden />}>
      <AdminLoading />
    </Frame>
  );
}

/** Checks the page's role. The frame is already on screen, so this only fills the content area. */
export default async function Gate({ min, children }: { min: Role; children: (me: Me) => Promise<React.ReactNode> | React.ReactNode }) {
  const me = await getMe();
  if (!me?.role) return null;
  if (!atLeast(me.role, min))
    return (
      <div className={card}>
        <h1 className="font-display text-2xl">This page needs {ROLES.find((r) => r.value === min)!.label.toLowerCase()} access</h1>
        <p className="mt-2 text-ink/70">You&apos;re signed in as {ROLES.find((r) => r.value === me.role)!.label.toLowerCase()}. Ask a super admin if you need more.</p>
      </div>
    );
  return <>{await children(me)}</>;
}

/** Content-area placeholder while a page's data loads. */
export function AdminLoading() {
  return (
    <div className="animate-pulse" role="status" aria-label="Loading">
      <div className="h-10 w-64 rounded-xl bg-ink/10" />
      <div className="mt-4 h-4 w-96 max-w-full rounded bg-ink/10" />
      <div className="mt-10 grid gap-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-28 rounded-2xl bg-white/70 ring-1 ring-ink/5" />
        ))}
      </div>
    </div>
  );
}
