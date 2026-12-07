import { motion } from "motion/react";
import { Clock, ExternalLink, Instagram, MapPin, Megaphone, Navigation, Phone } from "lucide-react";
import type { SiteContent } from "@/lib/content.functions";
import { copy, type Lang } from "@/lib/i18n";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";
import { pill, Reveal, SectionHeading } from "./shared";
import { statusDetail, type LiveStatus } from "./status";

export function Location({ lang }: { lang: Lang }) {
  const t = copy[lang].visit;
  return (
    <section id="localizacao" className="bg-background px-5 py-20 sm:px-8 sm:py-28">
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-16">
        <div>
          <SectionHeading kicker={t.kicker} title={t.title} />
          <Reveal delay={0.1}>
            <p className="mt-6 text-lg leading-relaxed text-foreground/80">{t.text}</p>
            <dl className="mt-8 space-y-5">
              <div className="flex gap-4">
                <MapPin className="mt-1 size-5 shrink-0 text-coffee" />
                <div>
                  <dt className="text-xs font-semibold tracking-[0.2em] text-coffee uppercase">{t.address}</dt>
                  <dd className="mt-1 text-lg">
                    {SITE.address.street}
                    <br />
                    {SITE.address.postal} {SITE.address.city}, {SITE.address.country}
                  </dd>
                </div>
              </div>
              <div className="flex gap-4">
                <Phone className="mt-1 size-5 shrink-0 text-coffee" />
                <div>
                  <dt className="text-xs font-semibold tracking-[0.2em] text-coffee uppercase">{t.phone}</dt>
                  <dd className="mt-1 text-lg">
                    <a href={SITE.phoneHref} className="underline-offset-4 hover:underline">
                      {SITE.phone}
                    </a>
                  </dd>
                </div>
              </div>
              <div className="flex gap-4">
                <Instagram className="mt-1 size-5 shrink-0 text-coffee" />
                <div>
                  <dt className="text-xs font-semibold tracking-[0.2em] text-coffee uppercase">Instagram</dt>
                  <dd className="mt-1 text-lg">
                    <a href={SITE.instagram} target="_blank" rel="noreferrer" className="underline-offset-4 hover:underline">
                      {SITE.instagramHandle}
                    </a>
                  </dd>
                </div>
              </div>
            </dl>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={SITE.directionsUrl} target="_blank" rel="noreferrer" className={pill.accent}>
                <Navigation className="size-4" />
                {t.directions}
              </a>
              <a href={SITE.mapsUrl} target="_blank" rel="noreferrer" className={pill.outline}>
                {t.openMaps}
                <ExternalLink className="size-4" />
              </a>
            </div>
          </Reveal>
        </div>
        <Reveal className="overflow-hidden rounded-3xl bg-beige shadow-(--shadow-soft)">
          <iframe
            title={`${SITE.name} — Google Maps`}
            src={SITE.mapEmbed}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
            className="h-[22rem] w-full border-0 sm:h-[30rem] lg:h-full lg:min-h-[32rem]"
          />
        </Reveal>
      </div>
    </section>
  );
}

function relativeTime(iso: string, lang: Lang) {
  const minutes = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  const rtf = new Intl.RelativeTimeFormat(lang === "pt" ? "pt-PT" : "en-GB", { numeric: "auto" });
  return minutes < 60 ? rtf.format(-minutes, "minute") : rtf.format(-Math.round(minutes / 60), "hour");
}

export function Hours({ lang, live, notices }: { lang: Lang; live: LiveStatus | null; notices: SiteContent["notices"] }) {
  const t = copy[lang];
  const open = live?.status.isOpen ?? false;
  const today = live?.status.today;
  const source = !live
    ? ""
    : live.source === "google" && live.fetchedAt
      ? t.status.sourceGoogle(relativeTime(live.fetchedAt, lang))
      : live.source === "failed"
        ? t.status.sourceFailed
        : t.status.sourceSite;

  return (
    <section id="horario" className="bg-charcoal px-5 py-20 text-cream sm:px-8 sm:py-28">
      <div className="mx-auto max-w-7xl">
        <SectionHeading kicker={t.hours.kicker} title={t.hours.title} light />
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <Reveal>
            <div
              data-testid="hours-card"
              className={cn(
                "relative h-full overflow-hidden rounded-3xl border p-7 sm:p-10",
                !live ? "border-cream/15" : open ? "border-open/40 bg-open/10" : "border-closed/40 bg-closed/10",
              )}
            >
              <div className="flex items-center gap-4" role="status" aria-live="polite">
                <span className="relative flex size-5">
                  {live && <span className={cn("status-ping absolute inline-flex size-full rounded-full", open ? "bg-open" : "bg-closed")} />}
                  <span className={cn("relative inline-flex size-5 rounded-full", !live ? "bg-cream/30" : open ? "bg-open" : "bg-closed")} />
                </span>
                <motion.p
                  key={live ? String(open) : "loading"}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="font-display text-4xl font-medium tracking-tight uppercase sm:text-5xl"
                >
                  {!live ? t.status.loading : open ? t.status.open : t.status.closed}
                </motion.p>
              </div>
              {live && <p className="mt-4 text-xl text-cream/85">{statusDetail(live, lang)}</p>}
              {live && today && (
                <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-cream/15 pt-6">
                  <div>
                    <dt className="text-xs tracking-[0.18em] text-cream/55 uppercase">{t.status.today}</dt>
                    <dd className="mt-1 text-lg font-semibold capitalize">{t.weekdays[live.weekday]}</dd>
                  </div>
                  <div>
                    <dt className="text-xs tracking-[0.18em] text-cream/55 uppercase">{t.status.opening}</dt>
                    <dd className="mt-1 text-lg font-semibold tabular-nums">{today.closed ? "—" : today.opens}</dd>
                  </div>
                  <div>
                    <dt className="text-xs tracking-[0.18em] text-cream/55 uppercase">{t.status.closing}</dt>
                    <dd className="mt-1 text-lg font-semibold tabular-nums">{today.closed ? "—" : today.closes}</dd>
                  </div>
                </dl>
              )}
              {live && today?.note && <p className="mt-4 text-sm text-orange">{today.note}</p>}
              <p className={cn("mt-6 flex items-start gap-2 text-xs", live?.source === "failed" ? "text-orange" : "text-cream/55")}>
                <Clock className="mt-0.5 size-3.5 shrink-0" />
                <span>
                  {source} {source && "·"} {t.status.timezone}
                </span>
              </p>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="h-full rounded-3xl border border-cream/15 p-7 sm:p-10">
              <h3 className="font-sans text-xs font-semibold tracking-[0.2em] text-orange uppercase">{t.hours.week}</h3>
              <ul className="mt-4 divide-y divide-cream/10">
                {[1, 2, 3, 4, 5, 6, 0].map((d) => {
                  const h = live?.schedule.weekly[d];
                  const isToday = live?.weekday === d;
                  return (
                    <li key={d} className={cn("flex items-center justify-between py-3 text-base", isToday ? "font-semibold text-cream" : "text-cream/70")}>
                      <span className="flex items-center gap-2 capitalize">
                        {isToday && <span className="size-1.5 rounded-full bg-orange" />}
                        {t.weekdays[d]}
                      </span>
                      <span className="tabular-nums">{!h ? "…" : h.closed ? t.hours.closed : `${h.opens} – ${h.closes}`}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </Reveal>
        </div>
        {notices.length > 0 && (
          <Reveal className="mt-6 rounded-3xl bg-orange p-7 text-charcoal sm:p-10">
            <h3 className="flex items-center gap-2 font-sans text-xs font-semibold tracking-[0.2em] uppercase">
              <Megaphone className="size-4" />
              {t.hours.notices}
            </h3>
            <ul className="mt-4 space-y-4">
              {notices.map((n) => (
                <li key={n.id}>
                  <p className="font-display text-2xl">{lang === "pt" ? n.title_pt : n.title_en || n.title_pt}</p>
                  <p className="mt-1 text-sm text-charcoal/80">{lang === "pt" ? n.body_pt : n.body_en || n.body_pt}</p>
                </li>
              ))}
            </ul>
          </Reveal>
        )}
      </div>
    </section>
  );
}

export function Contact({ lang }: { lang: Lang }) {
  const t = copy[lang];
  return (
    <section id="contactos" className="bg-orange px-5 py-20 text-charcoal sm:px-8 sm:py-24">
      <div className="mx-auto flex max-w-7xl flex-col items-start gap-8 lg:flex-row lg:items-end lg:justify-between">
        <Reveal>
          <svg aria-hidden="true" viewBox="0 0 64 72" className="mb-4 h-20 w-16 text-charcoal" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            {[20, 30, 40].map((x, i) => (
              <path key={x} className="steam" style={{ animationDelay: `${i * 0.8}s` }} d={`M${x} 30 C ${x - 5} 22, ${x + 5} 16, ${x} 6`} />
            ))}
            <path d="M10 38 h40 v10 a16 16 0 0 1 -16 16 h-8 a16 16 0 0 1 -16 -16 z" />
            <path d="M50 42 h4 a6 6 0 0 1 0 12 h-5" />
          </svg>
          <h2 className="text-5xl font-medium italic sm:text-7xl">{t.contact.title}</h2>
          <p className="mt-4 max-w-md text-lg text-charcoal/80">{t.contact.text}</p>
        </Reveal>
        <Reveal delay={0.1} className="flex flex-wrap gap-3">
          <a href={SITE.phoneHref} className={pill.dark}>
            <Phone className="size-4" />
            {t.contact.contactBtn}
          </a>
          <a href={SITE.directionsUrl} target="_blank" rel="noreferrer" className={pill.outline}>
            <Navigation className="size-4" />
            {t.visit.directions}
          </a>
          <a href={SITE.instagram} target="_blank" rel="noreferrer" className={pill.outline}>
            <Instagram className="size-4" />
            Instagram
          </a>
          <a href={SITE.tripadvisor} target="_blank" rel="noreferrer" className={pill.outline}>
            Tripadvisor
            <ExternalLink className="size-4" />
          </a>
        </Reveal>
      </div>
    </section>
  );
}
