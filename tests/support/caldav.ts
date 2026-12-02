import type { APIRequestContext } from "@playwright/test";
import { basicAuth, type User } from "./nextcloud.ts";

/** Seeds and inspects calendar data of one user over CalDAV, independent of the client under test */
export class CalDavClient {
  constructor(
    private readonly request: APIRequestContext,
    private readonly user: User,
  ) {}

  private calendarUrl(calendar: string): string {
    return `/remote.php/dav/calendars/${encodeURIComponent(this.user.userId)}/${calendar}/`;
  }

  /** The CalDAV path of an event stored with putEvent */
  objectPath(uid: string, calendar = "personal"): string {
    return this.objectUrl(uid, calendar);
  }

  private objectUrl(uid: string, calendar: string): string {
    return `${this.calendarUrl(calendar)}${encodeURIComponent(uid)}.ics`;
  }

  /** Store an iCalendar object; the file name is derived from its UID, which is returned */
  async putEvent(ics: string, calendar = "personal"): Promise<string> {
    const uid = /^UID:(.+)$/m.exec(ics)?.[1]?.trim();
    if (!uid) {
      throw new Error("iCalendar object has no UID");
    }
    const response = await this.request.put(this.objectUrl(uid, calendar), {
      headers: {
        ...basicAuth(this.user),
        "Content-Type": "text/calendar; charset=utf-8",
      },
      data: ics,
    });
    if (!response.ok()) {
      throw new Error(
        `PUT ${uid} failed: ${response.status()} ${await response.text()}`,
      );
    }
    return uid;
  }

  /** The iCalendar object stored by putEvent(), with folded lines joined */
  async getEvent(uid: string, calendar = "personal"): Promise<string> {
    const response = await this.request.get(this.objectUrl(uid, calendar), {
      headers: basicAuth(this.user),
    });
    if (!response.ok()) {
      throw new Error(
        `GET ${uid} failed: ${response.status()} ${await response.text()}`,
      );
    }
    return unfold(await response.text());
  }

  /**
   * The events in a calendar with exactly this SUMMARY. Match by title: new
   * users also get an example event on first login.
   */
  async findEvents(summary: string, calendar = "personal"): Promise<string[]> {
    const events = await this.listEvents(calendar);
    return events.filter((ics) =>
      new RegExp(`^SUMMARY:${escapeRegExp(summary)}\\r?$`, "m").test(ics),
    );
  }

  /** Create a calendar (MKCALENDAR) with the given URL slug and display name */
  async createCalendar(slug: string, displayName: string): Promise<void> {
    const response = await this.request.fetch(this.calendarUrl(slug), {
      method: "MKCALENDAR",
      headers: {
        ...basicAuth(this.user),
        "Content-Type": "application/xml; charset=utf-8",
      },
      data: `<?xml version="1.0" encoding="utf-8"?>
<c:mkcalendar xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav">
  <d:set><d:prop>
    <d:displayname>${escapeXml(displayName)}</d:displayname>
    <c:supported-calendar-component-set><c:comp name="VEVENT"/></c:supported-calendar-component-set>
  </d:prop></d:set>
</c:mkcalendar>`,
    });
    if (response.status() !== 201) {
      throw new Error(
        `MKCALENDAR ${slug} failed: ${response.status()} ${await response.text()}`,
      );
    }
  }

  /**
   * All iCalendar objects in a calendar (REPORT calendar-query), with folded
   * lines joined. Independent of file names, so it also finds objects the
   * client created or moved.
   */
  async listEvents(calendar = "personal"): Promise<string[]> {
    const response = await this.request.fetch(this.calendarUrl(calendar), {
      method: "REPORT",
      headers: {
        ...basicAuth(this.user),
        Depth: "1",
        "Content-Type": "application/xml; charset=utf-8",
      },
      data: `<?xml version="1.0" encoding="utf-8"?>
<c:calendar-query xmlns:d="DAV:" xmlns:c="urn:ietf:params:xml:ns:caldav">
  <d:prop><c:calendar-data/></d:prop>
  <c:filter><c:comp-filter name="VCALENDAR"><c:comp-filter name="VEVENT"/></c:comp-filter></c:filter>
</c:calendar-query>`,
    });
    if (response.status() !== 207) {
      throw new Error(
        `REPORT ${calendar} failed: ${response.status()} ${await response.text()}`,
      );
    }
    const body = await response.text();
    return [
      ...body.matchAll(
        /<cal:calendar-data[^>]*>([\s\S]*?)<\/cal:calendar-data>/g,
      ),
    ]
      .map((match) => unescapeXml(match[1] ?? ""))
      .map(unfold);
  }
}

function unfold(ics: string): string {
  return ics.replace(/\r?\n[ \t]/g, "");
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function unescapeXml(text: string): string {
  return text
    .replace(/&#13;/g, "\r")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&");
}
