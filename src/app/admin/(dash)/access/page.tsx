import { Suspense } from "react";
import Gate, { AdminLoading } from "@/components/admin/Gate";
import AccessPanel from "@/components/admin/AccessPanel";
import { listRequests, listStaff } from "@/lib/admin-data";
import { ROLES } from "@/lib/staff";
import { h1 } from "@/components/admin/ui";

export const metadata = { title: "People and access" };

export default function Page() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <Gate min="super_admin">
        {async (me) => {
          const [requests, staff] = await Promise.all([listRequests(), listStaff()]);
          return (
            <>
              <h1 className={h1}>People and access</h1>
              <p className="mb-8 mt-2 max-w-2xl text-ink/70">Anyone can sign in with Google, but they can&apos;t change anything until you approve them here.</p>
              <AccessPanel requests={requests} staff={staff} roles={ROLES} meId={me.id} />
            </>
          );
        }}
      </Gate>
    </Suspense>
  );
}
