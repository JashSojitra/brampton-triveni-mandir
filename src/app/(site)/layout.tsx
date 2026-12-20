import { Suspense, ViewTransition } from "react";
import SmoothScroll from "@/components/SmoothScroll";
import Header from "@/components/Header";
import { HelpdeskLive } from "@/components/Live";
import MadeBy from "@/components/MadeBy";
import MobileDock from "@/components/MobileDock";
import Footer from "@/components/Footer";
import Preloader from "@/components/Preloader";
import Cursor from "@/components/Cursor";
import ScrollChrome from "@/components/ui/ScrollChrome";
import EventPopup from "@/components/EventPopup";
import { getPopup } from "@/lib/content";

async function Popup() {
  const popup = await getPopup();
  return popup ? <EventPopup popup={popup} /> : null;
}

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SmoothScroll>
        <Header />
        <ViewTransition default="page">
          <main id="main">{children}</main>
        </ViewTransition>
        <Footer />
        <MobileDock />
        <HelpdeskLive />
        <MadeBy />
        <ScrollChrome />
      </SmoothScroll>
      <Suspense>
        <Popup />
      </Suspense>
      <Preloader />
      <Cursor />
    </>
  );
}
