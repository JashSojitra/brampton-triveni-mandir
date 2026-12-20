import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAuthConfigured } from "@/lib/auth";
import { getMe } from "@/lib/staff";
import GoogleButton from "@/components/admin/GoogleButton";
import { SetupNeeded } from "@/components/admin/Gate";

export const metadata = { title: "Sign in" };

async function SignIn({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (!isAuthConfigured) return <SetupNeeded />;
  if (await getMe()) redirect("/admin");
  const { error } = await searchParams;
  return (
    <div className="grid min-h-svh place-items-center bg-night px-5 py-16 text-ivory">
      <div className="w-full max-w-sm text-center">
        <Image src="/img/seal-white.png" alt="" width={80} height={80} className="mx-auto h-20 w-20" />
        <h1 className="font-display mt-6 text-4xl">Mandir admin</h1>
        <p className="mt-3 text-ivory/70">Update flyers, events, classes and the popup. Sign in with the Google account you use for mandir work.</p>
        <div className="mt-8">
          <GoogleButton />
        </div>
        {error && <p className="mt-4 text-sm font-semibold text-gold-soft">Google sign-in didn&apos;t finish. Try again.</p>}
        <p className="mt-8 text-sm text-ivory/60">New here? Sign in, then ask for access. A super admin approves each person.</p>
        <Link href="/" className="mt-6 inline-block text-sm font-semibold text-ivory/80 underline underline-offset-4 hover:text-gold-soft">
          Back to the website
        </Link>
      </div>
    </div>
  );
}

export default function Page(props: { searchParams: Promise<{ error?: string }> }) {
  return (
    <Suspense fallback={<div className="min-h-svh bg-night" />}>
      <SignIn {...props} />
    </Suspense>
  );
}
