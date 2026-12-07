import { useEffect, useMemo, useState } from "react";
import type { SiteContent } from "@/lib/content.functions";
import { addDays, computeStatus, lisbonNow, type HoursException, type OpenStatus, type Schedule } from "@/lib/hours";
import { copy, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export type HoursSource = "google" | "site" | "failed";

// Google's hours lead when the Google link works; dated notes the team saves in the staff area always win.
export function buildSchedule(content: SiteContent, lang: Lang, today: string): { schedule: Schedule; source: HoursSource; fetchedAt: string | null } {
  const site: Schedule = {
    weekly: Array.from({ length: 7 }, (_, weekday) => {
      const row = content.hours.find((h) => h.weekday === weekday);
      return row && !row.is_closed
        ? { closed: false, opens: row.opens.slice(0, 5), closes: row.closes.slice(0, 5) }
        : { closed: true, opens: "", closes: "" };
    }),
    exceptions: content.exceptions.map((e) => {
      const note = lang === "pt" ? e.note_pt : e.note_en || e.note_pt;
      return {
        day: e.day,
        closed: e.is_closed,
        ...(e.opens ? { opens: e.opens.slice(0, 5) } : {}),
        ...(e.closes ? { closes: e.closes.slice(0, 5) } : {}),
        ...(note ? { note } : {}),
      };
    }),
  };
  const g = content.google;
  if (g.state === "not_configured") return { schedule: site, source: "site", fetchedAt: null };
  if (g.state === "failed" || !g.data.weekly) return { schedule: site, source: "failed", fetchedAt: null };
  const dated: HoursException[] = [];
  if (g.data.dated.length > 0) {
    for (let i = 0; i < 7; i++) {
      const day = addDays(today, i);
      dated.push(g.data.dated.find((d) => d.day === day) ?? { day, closed: true });
    }
  }
  const siteDays = new Set(site.exceptions.map((e) => e.day));
  return {
    schedule: { weekly: g.data.weekly, exceptions: [...site.exceptions, ...dated.filter((d) => !siteDays.has(d.day))] },
    source: g.state === "ok" ? "google" : "failed",
    fetchedAt: g.fetchedAt,
  };
}

export type LiveStatus = { status: OpenStatus; schedule: Schedule; source: HoursSource; fetchedAt: string | null; weekday: number };

// Null until the page is live in the browser: the server never guesses the visitor's "now".
export function useLiveStatus(content: SiteContent, lang: Lang): LiveStatus | null {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 20_000);
    return () => window.clearInterval(id);
  }, []);
  return useMemo(() => {
    if (!now) return null;
    const n = lisbonNow(now);
    const built = buildSchedule(content, lang, n.date);
    return { ...built, status: computeStatus(built.schedule, now), weekday: n.weekday };
  }, [now, content, lang]);
}

export function formatDuration(minutes: number, lang: Lang) {
  const t = copy[lang].status;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h} ${t.h}${m > 0 ? ` ${m} ${t.min}` : ""}` : `${m} ${t.min}`;
}

export function statusDetail(live: LiveStatus, lang: Lang) {
  const t = copy[lang];
  const { status } = live;
  if (status.isOpen && status.minutesToClose !== null) {
    return status.minutesToClose <= 120
      ? t.status.closesIn(formatDuration(status.minutesToClose, lang))
      : t.status.closesAt(status.today.closes);
  }
  const next = status.nextOpen;
  if (!next) return t.status.closedToday;
  if (next.daysAhead === 0) return t.status.opensToday(next.time);
  if (next.daysAhead === 1) return t.status.opensTomorrow(next.time);
  return t.status.opensOn(t.weekdays[next.weekday] ?? "", next.time);
}

export function StatusPill({ live, lang, className }: { live: LiveStatus | null; lang: Lang; className?: string }) {
  const t = copy[lang].status;
  if (!live) {
    return (
      <span className={cn("inline-flex items-center gap-2 rounded-full border border-cream/20 px-4 py-2 text-xs font-medium text-cream/70", className)}>
        <span className="size-2 rounded-full bg-cream/40" />
        {t.loading}
      </span>
    );
  }
  const open = live.status.isOpen;
  return (
    <span
      role="status"
      data-testid="status-pill"
      className={cn(
        "inline-flex items-center gap-2.5 rounded-full border px-4 py-2 text-xs font-semibold tracking-wide uppercase backdrop-blur-sm",
        open ? "border-open/40 bg-open/15 text-cream" : "border-closed/40 bg-closed/15 text-cream",
        className,
      )}
    >
      <span className="relative flex size-2.5">
        <span className={cn("status-ping absolute inline-flex size-full rounded-full", open ? "bg-open" : "bg-closed")} />
        <span className={cn("relative inline-flex size-2.5 rounded-full", open ? "bg-open" : "bg-closed")} />
      </span>
      {open ? t.open : t.closed}
      <span className="font-normal tracking-normal normal-case text-cream/75">· {statusDetail(live, lang)}</span>
    </span>
  );
}
