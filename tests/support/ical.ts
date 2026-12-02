import { randomUUID } from "node:crypto";
import { localTime } from "./dates.ts";

export interface EventData {
  summary: string;
  /** YYYY-MM-DD of the (first) occurrence */
  date: string;
  /** Start, HH:MM in the browser's time zone */
  from: string;
  /** End on the same day, HH:MM in the browser's time zone */
  to: string;
  /** RRULE value, e.g. 'FREQ=WEEKLY;COUNT=5' */
  rrule?: string;
  uid?: string;
}

function icalUtc(iso: string): string {
  return new Date(iso)
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
}

/** Build a VCALENDAR with a single VEVENT; times are stored in UTC */
export function vevent(event: EventData): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//calendar-client-acceptance-tests//EN",
    "BEGIN:VEVENT",
    `UID:${event.uid ?? randomUUID()}`,
    `DTSTAMP:${icalUtc(new Date().toISOString())}`,
    `DTSTART:${icalUtc(localTime(event.date, event.from))}`,
    `DTEND:${icalUtc(localTime(event.date, event.to))}`,
    `SUMMARY:${event.summary}`,
    ...(event.rrule ? [`RRULE:${event.rrule}`] : []),
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.join("\r\n") + "\r\n";
}
