import { redirect } from "next/navigation";
import { isAuthConfigured } from "@/lib/auth";
import { hasDb } from "@/lib/db";
import { counts } from "@/lib/admin-data";
import { atLeast, getMe, ROLES, type Me, type Role } from "@/lib/staff";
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

/** Signs people in, sends anyone without access to the request screen, and wraps the page in the dashboard frame. */
export default async function Gate({ min, children }: { min: Role; children: (me: Me) => Promise<React.ReactNode> | React.ReactNode }) {
  if (!isAuthConfigured) return <SetupNeeded />;
  const me = await getMe();
  if (!me) redirect("/admin/sign-in");
  if (!me.role) return <RequestAccess me={me} />;

  const c = await counts();
  const items = [
    { href: "/admin", label: "Overview", icon: "home" },
    { href: "/admin/events", label: "Events and notices", icon: "events", badge: 0 },
    { href: "/admin/classes", label: "Classes", icon: "classes" },
    ...(atLeast(me.role, "admin") ? [{ href: "/admin/popup", label: "Popup", icon: "popup" }] : []),
    ...(me.role === "super_admin" ? [{ href: "/admin/access", label: "People and access", icon: "access", badge: c.requests }] : []),
    { href: "/admin/activity", label: "Activity", icon: "activity" },
  ];
  const roleLabel = ROLES.find((r) => r.value === me.role)!.label;
  const allowed = atLeast(me.role, min);

  return (
    <div className="min-h-svh bg-sand/60 lg:flex">
      <SideNav items={items} me={{ name: me.name, email: me.email, image: me.image, roleLabel }} />
      <div className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:px-12 lg:py-12">
        <div className="mx-auto max-w-6xl">
          {allowed ? (
            await children(me)
          ) : (
            <div className={card}>
              <h1 className="font-display text-2xl">This page needs {ROLES.find((r) => r.value === min)!.label.toLowerCase()} access</h1>
              <p className="mt-2 text-ink/70">You&apos;re signed in as {roleLabel.toLowerCase()}. Ask a super admin if you need more.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function AdminLoading() {
  return (
    <div className="grid min-h-svh place-items-center bg-sand/60" role="status">
      <span className="flex items-center gap-3 text-ink/60">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-ink/20 border-t-terra" />
        Loading the dashboard
      </span>
    </div>
  );
}
