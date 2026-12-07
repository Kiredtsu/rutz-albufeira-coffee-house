// Opening-hours logic. All times are wall-clock times in Europe/Lisbon.
export const TIME_ZONE = "Europe/Lisbon";

export type DayHours = { closed: boolean; opens: string; closes: string }; // "HH:MM"
export type HoursException = { day: string; closed: boolean; opens?: string; closes?: string; note?: string };
export type Schedule = { weekly: DayHours[]; exceptions: HoursException[] }; // weekly[0] = Sunday

export type LisbonNow = { date: string; weekday: number; minutes: number };

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function lisbonNow(now: Date): LisbonNow {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    weekday: Math.max(0, WEEKDAYS.indexOf(get("weekday"))),
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  };
}

export function toMinutes(time: string): number {
  const [h, m] = time.split(":");
  return Number(h ?? 0) * 60 + Number(m ?? 0);
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function hoursForDate(schedule: Schedule, date: string, weekday: number): DayHours & { note?: string } {
  const ex = schedule.exceptions.find((e) => e.day === date);
  if (ex) {
    if (ex.closed || !ex.opens || !ex.closes) {
      return { closed: true, opens: "", closes: "", ...(ex.note ? { note: ex.note } : {}) };
    }
    return { closed: false, opens: ex.opens, closes: ex.closes, ...(ex.note ? { note: ex.note } : {}) };
  }
  return schedule.weekly[weekday] ?? { closed: true, opens: "", closes: "" };
}

export type OpenStatus = {
  isOpen: boolean;
  today: DayHours & { note?: string };
  minutesToClose: number | null;
  nextOpen: { daysAhead: number; weekday: number; time: string } | null;
};

export function computeStatus(schedule: Schedule, now: Date): OpenStatus {
  const n = lisbonNow(now);
  const today = hoursForDate(schedule, n.date, n.weekday);
  const isOpen = !today.closed && n.minutes >= toMinutes(today.opens) && n.minutes < toMinutes(today.closes);
  if (isOpen) {
    return { isOpen, today, minutesToClose: toMinutes(today.closes) - n.minutes, nextOpen: null };
  }
  for (let i = 0; i <= 14; i++) {
    const weekday = (n.weekday + i) % 7;
    const h = hoursForDate(schedule, addDays(n.date, i), weekday);
    if (h.closed) continue;
    if (i === 0 && n.minutes >= toMinutes(h.opens)) continue; // already closed for today
    return { isOpen: false, today, minutesToClose: null, nextOpen: { daysAhead: i, weekday, time: h.opens } };
  }
  return { isOpen: false, today, minutesToClose: null, nextOpen: null };
}
