// The DSL's words for days, times and edit modes, and how they translate to
// what the drivers take: dates as YYYY-MM-DD, times as HH:MM.

import {
  addDays,
  thisWeek,
  WEEKDAYS,
  type Weekday,
} from "../../support/dates.ts";
import type { EditMode as DriverEditMode } from "../pages/EventPopover.ts";

/**
 * A day: a weekday of the current week ("wednesday"), as the tests mostly
 * use, or a date (YYYY-MM-DD), e.g. from nextWeek("wednesday")
 */
export type Day = Weekday | (string & {});

/** The date (YYYY-MM-DD) of a day */
export function dateOf(day: Day): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(day)) return day;
  if (!(WEEKDAYS as readonly string[]).includes(day)) {
    throw new Error(`Not a weekday or a date: ${day}`);
  }
  return thisWeek(day as Weekday);
}

/**
 * Days in a row, by their first and last day: "monday–friday" (a hyphen
 * works too between weekdays); or one day
 */
export type Days = string;

/** The dates (YYYY-MM-DD) of days in a row, or of one day */
export function datesOf(days: Days): string[] {
  const match =
    /^(\S+?)\s*–\s*(\S+)$/.exec(days) ?? /^([a-z]+)-([a-z]+)$/.exec(days);
  if (!match) return [dateOf(days)];
  const [first, last] = [dateOf(match[1]), dateOf(match[2])];
  const dates = [first];
  while (dates[dates.length - 1] < last) {
    dates.push(addDays(dates[dates.length - 1], 1));
  }
  if (dates[dates.length - 1] !== last) {
    throw new Error(`Not days in a row: ${days}`);
  }
  return dates;
}

/** Whether a string names days in a row ("monday–friday") rather than one day */
export const isRange = (days: string) => datesOf(days).length > 1;

/** A weekday of next week, e.g. nextWeek("wednesday"), as a date (YYYY-MM-DD) */
export function nextWeek(weekday: Weekday): string {
  return addDays(thisWeek(weekday), 7);
}

/**
 * When an event takes place on its day, in the browser's time zone:
 * "14:00–15:00" (24 hours; a hyphen works too) or "all day". In checks, the
 * start alone ("14:00") matches any end.
 */
export type Time = string;

/** A time as start and end (HH:MM), or the whole day */
export function timesOf(
  time: Time,
): { from: string; to?: string } | { allDay: true } {
  if (time === "all day") return { allDay: true };
  const match = /^(\d{2}:\d{2})(?:\s*[–-]\s*(\d{2}:\d{2}))?$/.exec(time);
  if (!match) {
    throw new Error(`Not a time like "14:00–15:00" or "all day": ${time}`);
  }
  return { from: match[1], to: match[2] };
}

/**
 * A moment of a day: "tuesday 14:00", or "tuesday" for a whole day or for any
 * time on it. As YYYY-MM-DD and HH:MM.
 */
export function momentOf(moment: string): { date: string; time?: string } {
  const match = /^(\S+)(?: (\d{2}:\d{2}))?$/.exec(moment);
  if (!match) throw new Error(`Not a day with a time: ${moment}`);
  return { date: dateOf(match[1]), time: match[2] };
}

/** How changes to a recurring event apply, as the PR calls them */
export type EditMode = "this occurrence" | "this and future" | "entire series";

const driverModes: Record<EditMode, DriverEditMode> = {
  "this occurrence": "occurrence",
  "this and future": "future",
  "entire series": "series",
};

/** The driver's name of an edit mode */
export function driverMode(mode: EditMode): DriverEditMode {
  return driverModes[mode];
}
