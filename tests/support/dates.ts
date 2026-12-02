// Dates relative to the current week, so a manual tester can find a test's
// events by opening the calendar's week view, and wall-clock times in the
// browser's time zone (see playwright.config.ts).

export const TIME_ZONE = "Europe/Berlin";

const WEEKDAYS = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
] as const;

export type Weekday = (typeof WEEKDAYS)[number];

/** Today, YYYY-MM-DD, in the browser's time zone */
export function today(): string {
  // en-CA formats as YYYY-MM-DD
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(
    new Date(),
  );
}

/** A date (YYYY-MM-DD) shifted by a number of days */
export function addDays(date: string, days: number): string {
  const day = new Date(`${date}T12:00:00Z`);
  day.setUTCDate(day.getUTCDate() + days);
  return day.toISOString().slice(0, 10);
}

/**
 * The given day of the current week (YYYY-MM-DD). Weeks run from Sunday to
 * Saturday, as in the calendar's week view for the en-US locale.
 */
export function thisWeek(weekday: Weekday): string {
  const now = today();
  const todayIndex = new Date(`${now}T12:00:00Z`).getUTCDay();
  return addDays(now, WEEKDAYS.indexOf(weekday) - todayIndex);
}

/** UTC instant (ISO 8601) of a wall-clock time (HH:MM) on a date in the browser's time zone */
export function localTime(date: string, time: string): string {
  const asIfUtc = new Date(`${date}T${time}:00Z`);
  // The zone's offset at about that instant; exact except within DST switches
  const offset = zoneOffsetMinutes(asIfUtc);
  return new Date(asIfUtc.getTime() - offset * 60_000).toISOString();
}

/** e.g. "Wednesday, January 16, 2030", as the calendar writes dates in accessible names */
export function longDate(date: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(`${date}T12:00:00Z`));
}

/** e.g. "20300116", as in iCalendar DATE-TIME values */
export function icalDate(date: string): string {
  return date.replace(/-/g, "");
}

function zoneOffsetMinutes(at: Date): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
  }).formatToParts(at);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((p) => p.type === type)?.value);
  const wallClockAsUtc = Date.UTC(
    part("year"),
    part("month") - 1,
    part("day"),
    part("hour"),
    part("minute"),
  );
  return (wallClockAsUtc - at.getTime()) / 60_000;
}
