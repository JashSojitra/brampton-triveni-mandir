import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | Mandir admin" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* the public site holds the page still while its opening scene loads; the dashboard doesn't */}
      <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.remove('is-loading')" }} />
      {children}
    </>
  );
}
