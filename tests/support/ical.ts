import { randomUUID } from "node:crypto";
import { addDays, icalDate, TIME_ZONE } from "./dates.ts";

/** An occurrence of a recurring event that was changed on its own */
export interface ExceptionData {
  /** YYYY-MM-DD of the occurrence it replaces */
  occurrence: string;
  /** YYYY-MM-DD it moved to; defaults to the occurrence's date */
  date?: string;
  /** Start, HH:MM in the browser's time zone */
  from: string;
  /** End on the same day, HH:MM in the browser's time zone */
  to: string;
  /** Defaults to the series' summary */
  summary?: string;
}

export type EventData = EventBase &
  (
    | {
        /** Start, HH:MM in the browser's time zone */
        from: string;
        /** End on the same day, HH:MM in the browser's time zone */
        to: string;
        allDay?: false;
      }
    | {
        /** Lasts the whole day of `date`; no exceptions */
        allDay: true;
      }
  );

interface EventBase {
  summary: string;
  /** YYYY-MM-DD of the (first) occurrence */
  date: string;
  /** RRULE value, e.g. 'FREQ=WEEKLY;COUNT=5' */
  rrule?: string;
  /** Changed occurrences of a recurring event */
  exceptions?: ExceptionData[];
  /** YYYY-MM-DD of occurrences deleted from a recurring event (EXDATE) */
  deletedOccurrences?: string[];
  /** Email address of the organizer who invited the attendees */
  organizer?: string;
  /** Email addresses of the invited attendees */
  attendees?: string[];
  uid?: string;
}

// Stored with the browser's time zone, so the editor shows the same times as the grid
const VTIMEZONES: Record<string, string[]> = {
  "Europe/Berlin": [
    "BEGIN:VTIMEZONE",
    "TZID:Europe/Berlin",
    "BEGIN:DAYLIGHT",
    "TZOFFSETFROM:+0100",
    "TZOFFSETTO:+0200",
    "TZNAME:CEST",
    "DTSTART:19700329T020000",
    "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU",
    "END:DAYLIGHT",
    "BEGIN:STANDARD",
    "TZOFFSETFROM:+0200",
    "TZOFFSETTO:+0100",
    "TZNAME:CET",
    "DTSTART:19701025T030000",
    "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU",
    "END:STANDARD",
    "END:VTIMEZONE",
  ],
};

/** A DATE-TIME property in the browser's time zone, e.g. DTSTART;TZID=Europe/Berlin:20261202T140000 */
function localProperty(name: string, date: string, time: string): string {
  return `${name};TZID=${TIME_ZONE}:${icalDate(date)}T${time.replace(":", "")}00`;
}

function utcNow(): string {
  return new Date()
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
}

/**
 * Build a VCALENDAR with one event: a VEVENT, plus one VEVENT with a
 * RECURRENCE-ID per exception. Times are in the browser's time zone.
 */
export function vevent(event: EventData): string {
  const vtimezone = VTIMEZONES[TIME_ZONE];
  if (!vtimezone) {
    throw new Error(`No VTIMEZONE for ${TIME_ZONE}`);
  }
  const uid = event.uid ?? randomUUID();
  const dtstamp = `DTSTAMP:${utcNow()}`;
  // An invitation: on the series and on each exception
  const participants = [
    ...(event.organizer ? [`ORGANIZER:mailto:${event.organizer}`] : []),
    ...(event.attendees ?? []).map(
      (email) =>
        `ATTENDEE;ROLE=REQ-PARTICIPANT;PARTSTAT=NEEDS-ACTION;RSVP=TRUE:mailto:${email}`,
    ),
  ];
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//calendar-client-acceptance-tests//EN",
    ...vtimezone,
    "BEGIN:VEVENT",
    `UID:${uid}`,
    dtstamp,
    ...(event.allDay
      ? [
          `DTSTART;VALUE=DATE:${icalDate(event.date)}`,
          `DTEND;VALUE=DATE:${icalDate(addDays(event.date, 1))}`,
        ]
      : [
          localProperty("DTSTART", event.date, event.from),
          localProperty("DTEND", event.date, event.to),
        ]),
    `SUMMARY:${event.summary}`,
    ...(event.rrule ? [`RRULE:${event.rrule}`] : []),
    ...(event.deletedOccurrences ?? []).map((date) =>
      event.allDay
        ? `EXDATE;VALUE=DATE:${icalDate(date)}`
        : localProperty("EXDATE", date, event.from),
    ),
    ...participants,
    "END:VEVENT",
  ];
  for (const exception of event.exceptions ?? []) {
    if (event.allDay) {
      throw new Error("Exceptions of all-day events are not supported");
    }
    const date = exception.date ?? exception.occurrence;
    lines.push(
      "BEGIN:VEVENT",
      `UID:${uid}`,
      dtstamp,
      // The original start of the occurrence it replaces
      localProperty("RECURRENCE-ID", exception.occurrence, event.from),
      localProperty("DTSTART", date, exception.from),
      localProperty("DTEND", date, exception.to),
      `SUMMARY:${exception.summary ?? event.summary}`,
      ...participants,
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.join("\r\n") + "\r\n";
}

/**
 * The VEVENTs of a stored iCalendar object: the series (or single event) and
 * its exceptions (VEVENTs with a RECURRENCE-ID).
 */
export function splitEvent(ics: string): {
  series: string;
  exceptions: string[];
} {
  const vevents = [
    ...ics.matchAll(/^BEGIN:VEVENT\r?\n[\s\S]*?^END:VEVENT\r?$/gm),
  ].map((match) => match[0]);
  const isException = (vevent: string) => /^RECURRENCE-ID[;:]/m.test(vevent);
  const series = vevents.filter((vevent) => !isException(vevent));
  if (series.length !== 1) {
    throw new Error(`Expected one series VEVENT, found ${series.length}`);
  }
  return { series: series[0], exceptions: vevents.filter(isException) };
}
