import { motion } from "motion/react";
import type { ReactNode } from "react";
import { queryOptions } from "@tanstack/react-query";
import { getSiteContent, type SiteContent } from "@/lib/content.functions";
import { copy, type Lang } from "@/lib/i18n";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";

export const siteContentQuery = queryOptions({
  queryKey: ["site-content"],
  queryFn: () => getSiteContent(),
  staleTime: 60_000,
});

export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, delay, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeading({ kicker, title, light, className }: { kicker: string; title: string; light?: boolean; className?: string }) {
  return (
    <Reveal className={cn("max-w-2xl", className)}>
      <p className={cn("mb-3 text-xs font-semibold uppercase tracking-[0.28em]", light ? "text-orange" : "text-coffee")}>{kicker}</p>
      <h2 className={cn("text-4xl leading-[1.05] font-medium text-balance sm:text-5xl lg:text-6xl", light ? "text-cream" : "text-foreground")}>
        {title}
      </h2>
    </Reveal>
  );
}

const pillBase =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange";
export const pill = {
  accent: cn(pillBase, "bg-orange text-charcoal hover:shadow-[0_12px_30px_-12px_var(--orange)]"),
  dark: cn(pillBase, "bg-charcoal text-cream hover:bg-coffee"),
  outlineLight: cn(pillBase, "border border-cream/40 text-cream hover:bg-cream hover:text-charcoal"),
  outline: cn(pillBase, "border border-charcoal/25 text-charcoal hover:bg-charcoal hover:text-cream"),
};

export function homeHead(lang: Lang, data: SiteContent | undefined) {
  const t = copy[lang];
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CafeOrCoffeeShop",
    name: SITE.name,
    description: t.meta.description,
    address: {
      "@type": "PostalAddress",
      streetAddress: SITE.address.street,
      postalCode: SITE.address.postal,
      addressLocality: SITE.address.city,
      addressCountry: "PT",
    },
    geo: { "@type": "GeoCoordinates", latitude: SITE.geo.lat, longitude: SITE.geo.lng },
    sameAs: [SITE.instagram, SITE.tripadvisor],
    servesCuisine: ["Coffee", "Brunch", "Breakfast"],
    ...(data
      ? {
          openingHoursSpecification: data.hours
            .filter((h) => !h.is_closed)
            .map((h) => ({
              "@type": "OpeningHoursSpecification",
              dayOfWeek: days[h.weekday],
              opens: h.opens.slice(0, 5),
              closes: h.closes.slice(0, 5),
            })),
        }
      : {}),
  };
  return {
    meta: [
      { title: t.meta.title },
      { name: "description", content: t.meta.description },
      { property: "og:title", content: t.meta.title },
      { property: "og:description", content: t.meta.description },
      { property: "og:type", content: "restaurant" },
      { property: "og:locale", content: lang === "pt" ? "pt_PT" : "en_GB" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    scripts: [{ type: "application/ld+json", children: JSON.stringify(jsonLd) }],
  };
}
