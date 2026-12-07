import { describe, expect, it } from "vitest";
import { computeStatus, lisbonNow, type Schedule } from "@/lib/hours";

const daily = { closed: false, opens: "09:00", closes: "17:00" };
const schedule: Schedule = { weekly: Array.from({ length: 7 }, () => daily), exceptions: [] };

describe("opening status (Europe/Lisbon)", () => {
  it("reads the clock in Lisbon, including summer time", () => {
    // 2026-07-01 08:30 UTC is 09:30 in Lisbon (UTC+1 in summer); a Wednesday.
    expect(lisbonNow(new Date("2026-07-01T08:30:00Z"))).toEqual({ date: "2026-07-01", weekday: 3, minutes: 570 });
  });

  it("is open during the day and reports the time left until closing", () => {
    const s = computeStatus(schedule, new Date("2026-12-07T16:15:00Z")); // 16:15 Lisbon in winter
    expect(s.isOpen).toBe(true);
    expect(s.minutesToClose).toBe(45);
  });

  it("is closed at closing time and points to tomorrow's opening", () => {
    const s = computeStatus(schedule, new Date("2026-12-07T17:00:00Z"));
    expect(s.isOpen).toBe(false);
    expect(s.nextOpen).toEqual({ daysAhead: 1, weekday: 2, time: "09:00" });
  });

  it("before opening, the next opening is today", () => {
    const s = computeStatus(schedule, new Date("2026-12-07T07:00:00Z"));
    expect(s.isOpen).toBe(false);
    expect(s.nextOpen).toEqual({ daysAhead: 0, weekday: 1, time: "09:00" });
  });

  it("a dated exception (holiday) overrides the weekly hours", () => {
    const withHoliday: Schedule = { ...schedule, exceptions: [{ day: "2026-12-25", closed: true }] };
    const s = computeStatus(withHoliday, new Date("2026-12-25T12:00:00Z"));
    expect(s.isOpen).toBe(false);
    expect(s.today.closed).toBe(true);
    expect(s.nextOpen).toEqual({ daysAhead: 1, weekday: 6, time: "09:00" });
  });
});
