import Image from "next/image";
import CopyButton from "@/components/ui/CopyButton";
import type { Me } from "@/lib/staff";
import { signOutAction } from "@/app/admin/actions";
import RequestForm from "./RequestForm";
import { card, h1 } from "./ui";

/** What someone sees after signing in before a super admin has given them access. */
export default function RequestAccess({ me }: { me: Me }) {
  return (
    <div className="min-h-svh bg-sand/60 px-5 py-16">
      <div className="mx-auto max-w-xl">
        <Image src="/img/seal-colour.png" alt="" width={64} height={64} className="h-16 w-16" />
        <h1 className={`${h1} mt-6`}>Namaste, {me.name.split(" ")[0]}</h1>
        <p className="mt-3 text-ink/75">
          You&apos;re signed in as <strong>{me.email}</strong>, but you don&apos;t have access to the dashboard yet.
        </p>

        <div className={`${card} mt-8`}>
          <p className="text-sm font-semibold text-ink">Your account ID</p>
          <p className="mt-1 text-sm text-ink/60">A super admin approves you by this ID. Share it with them if they ask.</p>
          <div className="mt-3">
            <CopyButton value={me.id} toastTitle="Account ID copied" />
          </div>
        </div>

        <div className={`${card} mt-4`}>
          {me.request === "pending" ? (
            <>
              <h2 className="font-display text-2xl">Request sent</h2>
              <p className="mt-2 text-ink/70">A super admin will review it. Refresh this page after they approve you.</p>
            </>
          ) : (
            <>
              <h2 className="font-display text-2xl">{me.request === "declined" ? "Ask again" : "Ask for access"}</h2>
              {me.request === "declined" && <p className="mt-2 text-ink/70">Your last request wasn&apos;t approved. You can send another with more detail.</p>}
              <RequestForm />
            </>
          )}
        </div>

        <form action={signOutAction} className="mt-6">
          <button className="text-sm font-semibold text-ink/70 underline underline-offset-4 hover:text-ink">Sign out and use a different Google account</button>
        </form>
      </div>
    </div>
  );
}
