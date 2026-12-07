import { useSuspenseQuery } from "@tanstack/react-query";
import { MotionConfig } from "motion/react";
import type { MouseEvent } from "react";
import type { Lang } from "@/lib/i18n";
import { MenuSection } from "./MenuSection";
import { About, Experience, Gallery, Reviews } from "./Sections";
import { siteContentQuery } from "./shared";
import { useLiveStatus } from "./status";
import { Suggestions } from "./Suggestions";
import { Footer, Header, Hero, IntroCurtain, MobileBar } from "./Top";
import { Contact, Hours, Location } from "./Visit";

// In-page links scroll themselves: the router's scroll restoration otherwise cancels native hash jumps.
function scrollToAnchor(e: MouseEvent<HTMLDivElement>) {
  const link = (e.target as HTMLElement).closest("a");
  const href = link?.getAttribute("href");
  if (!href || !href.startsWith("#")) return;
  const target = document.getElementById(href.slice(1));
  if (!target) return;
  e.preventDefault();
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Wait a frame so a closing mobile menu has released its height first.
  window.setTimeout(() => target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }), 50);
}

export function SitePage({ lang }: { lang: Lang }) {
  // Refetching every few minutes keeps hours, notices and the Google status current without a reload.
  const { data } = useSuspenseQuery({ ...siteContentQuery, refetchInterval: 5 * 60_000 });
  const live = useLiveStatus(data, lang);
  const visitorPhotos = data.google.state === "ok" || data.google.state === "stale" ? (data.google.data.photos ?? []) : [];
  return (
    <MotionConfig reducedMotion="user">
      <div lang={lang === "pt" ? "pt-PT" : "en"} onClick={scrollToAnchor} className="overflow-x-clip">
        <IntroCurtain />
        <Header lang={lang} />
        <main>
          <Hero lang={lang} live={live} />
          <About lang={lang} photos={visitorPhotos} />
          <Suggestions lang={lang} menu={data.menu} />
          <MenuSection lang={lang} menu={data.menu} />
          <Experience lang={lang} />
          <Gallery lang={lang} />
          <Reviews lang={lang} google={data.google} />
          <Location lang={lang} />
          <Hours lang={lang} live={live} notices={data.notices} />
          <Contact lang={lang} />
        </main>
        <Footer lang={lang} />
        <MobileBar lang={lang} />
      </div>
    </MotionConfig>
  );
}
