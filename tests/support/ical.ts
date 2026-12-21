import { randomUUID } from "node:crypto";
import {
  addDays,
  epochToBrowserTime,
  icalDate,
  TIME_ZONE,
  zonedTimeToEpoch,
} from "./dates.ts";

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

/** A moment as stored, in the browser's time zone: a date, and a time unless it is a whole day */
export interface StoredMoment {
  /** YYYY-MM-DD */
  date: string;
  /** HH:MM (HH:MM:SS if the seconds are not 0); undefined for a whole day */
  time?: string;
}

/** An invited person and their answer */
export interface StoredAttendee {
  email: string;
  /** PARTSTAT, e.g. "NEEDS-ACTION" or "ACCEPTED" */
  status: string;
}

/**
 * The fields an event and a changed occurrence have in common. Fields that are
 * not stored are there as undefined, so that toMatchObject({ location:
 * undefined }) checks that there is none.
 */
interface StoredComponent {
  summary: string;
  location?: string;
  /** YYYY-MM-DD of the start */
  date: string;
  /** Start, HH:MM in the browser's time zone; undefined for an all-day event */
  from?: string;
  /** End on the day of `endDate`, HH:MM in the browser's time zone; undefined for an all-day event */
  to?: string;
  /** YYYY-MM-DD of the end; for an all-day event the day after its last day */
  endDate?: string;
  attendees: StoredAttendee[];
}

/** A changed occurrence of a series, as stored */
export interface StoredException extends StoredComponent {
  /** The original start of the occurrence it replaces (RECURRENCE-ID) */
  occurrence: StoredMoment;
}

/**
 * An event as stored on the server, in the shape tests seed events with
 * (see EventData), with every time in the browser's time zone
 */
export interface StoredEvent extends StoredComponent {
  allDay: boolean;
  /** The time zone the start is stored in, e.g. "Europe/Berlin"; undefined for all-day and floating times */
  timeZone?: string;
  /** RRULE value, e.g. "FREQ=DAILY;COUNT=5"; undefined for a single event */
  rrule?: string;
  /** Deleted occurrences (EXDATE) */
  deletedOccurrences: StoredMoment[];
  /** Changed occurrences (VEVENTs with a RECURRENCE-ID) */
  /** In the order of the occurrences they change */
  exceptions: StoredException[];
}

interface Property {
  name: string;
  params: Record<string, string>;
  value: string;
}

/** The content lines of one VEVENT (folded lines must be joined already) */
function properties(vevent: string): Property[] {
  const result: Property[] = [];
  for (const line of vevent.split(/\r?\n/)) {
    // The value starts at the first colon outside of a quoted parameter
    let quoted = false;
    let colon = -1;
    for (let i = 0; i < line.length; i++) {
      if (line[i] === '"') quoted = !quoted;
      if (line[i] === ":" && !quoted) {
        colon = i;
        break;
      }
    }
    if (colon < 0) continue;
    const [name = "", ...params] = line.slice(0, colon).split(";");
    result.push({
      name: name.toUpperCase(),
      params: Object.fromEntries(
        params.map((param) => {
          const [key = "", value = ""] = param.split("=");
          return [key.toUpperCase(), value.replace(/^"|"$/g, "")];
        }),
      ),
      value: line.slice(colon + 1),
    });
  }
  return result;
}

/** A DATE or DATE-TIME value, in the browser's time zone */
function moment(value: string, timeZone?: string): StoredMoment {
  const match = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z?))?$/.exec(
    value,
  );
  if (!match) {
    throw new Error(`Not an iCalendar date or date-time: ${value}`);
  }
  const [, year, month, day, hours, minutes, seconds, utc] = match;
  const date = `${year}-${month}-${day}`;
  if (hours === undefined) {
    return { date, time: undefined };
  }
  const time = `${hours}:${minutes}:${seconds}`;
  // Floating times are shown as they are, in the browser's time zone
  const zone = utc ? "UTC" : (timeZone ?? TIME_ZONE);
  return epochToBrowserTime(zonedTimeToEpoch(date, time, zone));
}

function propertyMoment(property: Property): StoredMoment {
  return moment(property.value, property.params.TZID);
}

function unescapeText(value: string): string {
  return value.replace(/\\([,;\\])/g, "$1").replace(/\\[nN]/g, "\n");
}

function component(props: Property[]): StoredComponent {
  const find = (name: string) => props.find((p) => p.name === name);
  const start = find("DTSTART");
  if (!start) {
    throw new Error("VEVENT without DTSTART");
  }
  const begin = propertyMoment(start);
  const endProperty = find("DTEND");
  const end = endProperty ? propertyMoment(endProperty) : undefined;
  const location = find("LOCATION");
  return {
    summary: unescapeText(find("SUMMARY")?.value ?? ""),
    location: location ? unescapeText(location.value) : undefined,
    date: begin.date,
    from: begin.time,
    to: end?.time,
    endDate: end?.date,
    attendees: props
      .filter((p) => p.name === "ATTENDEE")
      .map((p) => ({
        email: p.value.replace(/^mailto:/i, ""),
        status: p.params.PARTSTAT ?? "NEEDS-ACTION",
      })),
  };
}

/**
 * Read a stored iCalendar object with one event (folded lines must be joined
 * already, as CalDavClient returns them)
 */
export function parseEvent(ics: string): StoredEvent {
  const { series, exceptions } = splitEvent(ics);
  const props = properties(series);
  const start = props.find((p) => p.name === "DTSTART");
  const rrule = props.find((p) => p.name === "RRULE");
  return {
    ...component(props),
    allDay: start?.params.VALUE === "DATE",
    timeZone: start?.params.TZID,
    rrule: rrule?.value,
    deletedOccurrences: props
      .filter((p) => p.name === "EXDATE")
      .flatMap((p) =>
        p.value.split(",").map((value) => moment(value, p.params.TZID)),
      ),
    exceptions: exceptions
      .map((vevent) => {
        const exceptionProps = properties(vevent);
        const recurrenceId = exceptionProps.find(
          (p) => p.name === "RECURRENCE-ID",
        );
        if (!recurrenceId) {
          throw new Error("Exception without RECURRENCE-ID");
        }
        return {
          occurrence: propertyMoment(recurrenceId),
          ...component(exceptionProps),
        };
      })
      // In the order of the occurrences they change, as the calendar shows them
      .sort((a, b) =>
        `${a.occurrence.date} ${a.occurrence.time ?? ""}`.localeCompare(
          `${b.occurrence.date} ${b.occurrence.time ?? ""}`,
        ),
      ),
  };
}
