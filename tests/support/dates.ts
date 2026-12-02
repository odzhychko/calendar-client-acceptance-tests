// Dates relative to the current week, so a manual tester can find a test's
// events by opening the calendar's week view. Times are wall-clock times in
// the browser's time zone (see playwright.config.ts).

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

/** e.g. "Jan 16, 2030", as the editor's date fields show dates */
export function mediumDate(date: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(`${date}T12:00:00Z`));
}

/** e.g. "20300116", as in iCalendar DATE-TIME values */
export function icalDate(date: string): string {
  return date.replace(/-/g, "");
}
