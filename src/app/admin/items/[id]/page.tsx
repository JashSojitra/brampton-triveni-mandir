import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import Gate, { AdminLoading } from "@/components/admin/Gate";
import ItemForm from "@/components/admin/ItemForm";
import { getItem } from "@/lib/admin-data";
import type { Kind } from "@/lib/content";
import { h1 } from "@/components/admin/ui";

export const metadata = { title: "Edit" };

const NEW_TITLE: Record<Kind, string> = { event: "New event", notice: "New notice", class: "New class" };

async function Body({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ kind?: string }> }) {
  const { id } = await params;
  const { kind: k } = await searchParams;
  const kind: Kind = k === "class" || k === "notice" ? k : "event";
  return (
    <Gate min="editor">
      {async () => {
        const item = id === "new" ? null : await getItem(id);
        if (id !== "new" && !item) notFound();
        const back = (item?.kind ?? kind) === "class" ? "/admin/classes" : "/admin/events";
        return (
          <>
            <Link href={back} className="text-sm font-semibold text-ink/60 hover:text-ink">← Back</Link>
            <h1 className={`${h1} mb-8 mt-2`}>{item ? `Edit “${item.title}”` : NEW_TITLE[kind]}</h1>
            <ItemForm item={item} kind={kind} />
          </>
        );
      }}
    </Gate>
  );
}

export default function Page(props: { params: Promise<{ id: string }>; searchParams: Promise<{ kind?: string }> }) {
  return (
    <Suspense fallback={<AdminLoading />}>
      <Body {...props} />
    </Suspense>
  );
}
