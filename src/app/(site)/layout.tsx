import { Suspense } from "react";
import PageFade from "@/components/PageFade";
import CrashWatch from "@/components/CrashWatch";
import SmoothScroll from "@/components/SmoothScroll";
import Header from "@/components/Header";
import { HelpdeskLive } from "@/components/Live";
import MadeBy from "@/components/MadeBy";
import StaffShortcut from "@/components/StaffShortcut";
import MobileDock from "@/components/MobileDock";
import Footer from "@/components/Footer";
import Preloader from "@/components/Preloader";
import Cursor from "@/components/Cursor";
import ScrollChrome from "@/components/ui/ScrollChrome";
import EventPopup from "@/components/EventPopup";
import NewYearCountdown from "@/components/NewYearCountdown";
import { getImageMap, getPopup, getTimers } from "@/lib/content";
import { SiteImagesProvider } from "@/components/SiteImages";
import { TimerProvider } from "@/components/TimerSettings";

async function SiteData({ children }: { children: React.ReactNode }) {
  const [timers, images] = await Promise.all([getTimers(), getImageMap()]);
  return (
    <SiteImagesProvider value={images}>
      <TimerProvider value={timers}>{children}</TimerProvider>
    </SiteImagesProvider>
  );
}

async function Popup() {
  const popup = await getPopup();
  return popup ? <EventPopup popup={popup} /> : null;
}

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteData>
      <SmoothScroll>
        <Header />
        <main id="main">{children}</main>
        <PageFade />
        <CrashWatch />
        <Footer />
        <MobileDock />
        <HelpdeskLive />
        <MadeBy />
        <StaffShortcut />
        <ScrollChrome />
      </SmoothScroll>
      <Preloader />
      </SiteData>
      <Suspense>
        <Popup />
      </Suspense>
      <NewYearCountdown />
      <Cursor />
    </>
  );
}
