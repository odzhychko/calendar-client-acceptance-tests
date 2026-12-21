// Dates relative to the current week, so a manual tester can find a test's
// events by opening the calendar's week view. Times are wall-clock times in
// the browser's time zone (see playwright.config.ts).

export const TIME_ZONE = "Europe/Berlin";

export const WEEKDAYS = [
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

/**
 * How many weeks (Sunday to Saturday) lie between the weeks of two dates (YYYY-MM-DD):
 * 0 for the same week, 1 if the second date is in the week after the first, etc.
 */
export function weeksBetween(from: string, to: string): number {
  const sunday = (date: string) => {
    const day = new Date(`${date}T12:00:00Z`);
    return addDays(date, -day.getUTCDay());
  };
  const days =
    (Date.parse(`${sunday(to)}T12:00:00Z`) -
      Date.parse(`${sunday(from)}T12:00:00Z`)) /
    86_400_000;
  return Math.round(days / 7);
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

/**
 * A wall-clock time (HH:MM) on a date in the browser's time zone, in seconds
 * since the epoch, as the calendar's addresses identify occurrences
 */
export function unixTime(date: string, time: string): number {
  return zonedTimeToEpoch(date, time, TIME_ZONE) / 1000;
}

/** The offset of a time zone from UTC at a moment (milliseconds since the epoch), in minutes */
function offsetMinutes(timeZone: string, epoch: number): number {
  // e.g. "GMT+01:00"; just "GMT" for UTC itself
  const offset =
    new Intl.DateTimeFormat("en-US", {
      timeZone,
      timeZoneName: "longOffset",
    })
      .formatToParts(epoch)
      .find((part) => part.type === "timeZoneName")?.value ?? "GMT";
  const [, sign = "+", hours = "0", minutes = "0"] =
    /^GMT([+-])(\d{2}):(\d{2})$/.exec(offset) ?? [];
  return (sign === "-" ? -1 : 1) * (Number(hours) * 60 + Number(minutes));
}

/**
 * A wall-clock time (HH:MM or HH:MM:SS) on a date (YYYY-MM-DD) in a time zone,
 * in milliseconds since the epoch
 */
export function zonedTimeToEpoch(
  date: string,
  time: string,
  timeZone: string,
): number {
  const seconds = time.length === 5 ? `${time}:00` : time;
  const asUtc = Date.parse(`${date}T${seconds}Z`);
  // Again with the offset at the result, in case it lies across a DST change
  const first = asUtc - offsetMinutes(timeZone, asUtc) * 60_000;
  return asUtc - offsetMinutes(timeZone, first) * 60_000;
}

/**
 * A moment (milliseconds since the epoch) as a date (YYYY-MM-DD) and a
 * wall-clock time in the browser's time zone (HH:MM, or HH:MM:SS if the
 * seconds are not 0)
 */
export function epochToBrowserTime(epoch: number): {
  date: string;
  time: string;
} {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: TIME_ZONE,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
      .formatToParts(epoch)
      .map((part) => [part.type, part.value]),
  );
  const seconds = parts.second === "00" ? "" : `:${parts.second}`;
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    time: `${parts.hour}:${parts.minute}${seconds}`,
  };
}

/**
 * A wall-clock time (HH:MM) on a date in the browser's time zone, as an
 * iCalendar UTC value, e.g. "20300116T130000Z" (as in RRULE's UNTIL)
 */
export function icalUtc(date: string, time: string): string {
  return new Date(unixTime(date, time) * 1000)
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
}
