"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { signOutAction } from "@/app/admin/actions";

type Item = { href: string; label: string; icon: string; badge?: number };

const ICONS: Record<string, string> = {
  home: "M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z",
  events: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  classes: "M3 8l9-4 9 4-9 4zM7 10v5c0 1.5 2.5 3 5 3s5-1.5 5-3v-5",
  popup: "M4 5h16v11H8l-4 4zM8 9h8M8 12h5",
  access: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 20c0-3.3 3.6-6 8-6s8 2.7 8 6",
  activity: "M3 12h4l3-8 4 16 3-8h4",
  tv: "M3 5h18v12H3zM8 21h8M12 17v4",
  timers: "M12 21a8 8 0 100-16 8 8 0 000 16zM12 9v4l2.5 2.5M9 2h6",
  stories: "M5 4h14v16H5zM8.5 8h7M8.5 11.5h7M8.5 15h4",
  gallery: "M3 7h4v13H3zM9 4h12v16H9zM9 15l3.5-3.5 3 3 2-2L21 16",
  images: "M4 5h16v14H4zM4 15l4.5-4.5 4 4 2.5-2.5L20 17M15 9.5a1 1 0 100-.01",
  knowledge: "M5 4h10l4 4v12H5zM15 4v4h4M8.5 12h7M8.5 15.5h7",
};

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}

export default function SideNav({ items, me }: { items: Item[]; me: { name: string; email: string; image: string | null; roleLabel: string } }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  const active = (href: string) => (href === "/admin" ? path === "/admin" : path.startsWith(href));

  const nav = (
    <nav aria-label="Dashboard" className="flex flex-col gap-1">
      {items.map((it) => (
        <Link
          key={it.href}
          href={it.href}
          aria-current={active(it.href) ? "page" : undefined}
          className={`flex items-center gap-3 rounded-xl px-3 py-2.5 font-semibold transition-colors ${
            active(it.href) ? "bg-gold text-ink" : "text-ivory/80 hover:bg-white/10 hover:text-ivory"
          }`}
        >
          <Icon d={ICONS[it.icon]} />
          <span className="flex-1">{it.label}</span>
          {Boolean(it.badge) && <span className="rounded-full bg-terra px-2 py-0.5 text-xs font-bold text-ivory">{it.badge}</span>}
        </Link>
      ))}
    </nav>
  );

  const account = (
    <div className="mt-auto border-t border-white/10 pt-4">
      <div className="flex items-center gap-3">
        {me.image ? (
          <Image src={me.image} alt="" width={36} height={36} className="h-9 w-9 rounded-full" unoptimized />
        ) : (
          <span className="grid h-9 w-9 place-items-center rounded-full bg-terra font-bold">{me.name.slice(0, 1)}</span>
        )}
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{me.name}</p>
          <p className="truncate text-sm text-ivory/60">{me.roleLabel}</p>
        </div>
      </div>
      <div className="mt-4 flex gap-2">
        <Link href="/" className="flex-1 rounded-full bg-white/10 px-3 py-2 text-center text-sm font-semibold hover:bg-white/20">
          View site
        </Link>
        <form action={signOutAction} onSubmit={() => { try { localStorage.removeItem("mandir-staff"); } catch {} }} className="flex-1">
          <button className="w-full rounded-full bg-white/10 px-3 py-2 text-sm font-semibold hover:bg-white/20">Sign out</button>
        </form>
      </div>
    </div>
  );

  return (
    <>
      {/* phones: a top bar with a menu button */}
      <div className="sticky top-0 z-40 flex items-center justify-between bg-night px-4 py-3 text-ivory lg:hidden">
        <Link href="/admin" className="flex items-center gap-2 font-display text-lg">
          <Image src="/img/seal-white.png" alt="" width={32} height={32} className="h-8 w-8" />
          Mandir admin
        </Link>
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="admin-menu" className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold">
          {open ? "Close" : "Menu"}
        </button>
      </div>
      {open && (
        <div id="admin-menu" className="fixed inset-x-0 bottom-0 top-14 z-40 flex flex-col overflow-y-auto bg-night p-4 text-ivory lg:hidden">
          {nav}
          {account}
        </div>
      )}
      <aside className="sticky top-0 hidden h-svh w-64 shrink-0 flex-col bg-night p-5 text-ivory lg:flex">
        <Link href="/admin" className="mb-8 flex items-center gap-3">
          <Image src="/img/seal-white.png" alt="" width={40} height={40} className="h-10 w-10" />
          <span className="font-display leading-tight">
            <span className="block text-sm text-ivory/70">Triveni Mandir</span>
            <span className="block text-lg">Admin</span>
          </span>
        </Link>
        {nav}
        {account}
      </aside>
    </>
  );
}
