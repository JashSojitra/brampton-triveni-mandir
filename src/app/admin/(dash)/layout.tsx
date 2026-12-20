import { Suspense } from "react";
import { Shell, ShellLoading } from "@/components/admin/Gate";

// The sidebar stays on screen between pages; only the content area reloads.
export default function DashLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<ShellLoading />}>
      <Shell>{children}</Shell>
    </Suspense>
  );
}
