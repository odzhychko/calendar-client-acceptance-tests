import { test as base } from "@playwright/test";
import { CalDavClient } from "../support/caldav.ts";
import { takeScreenshot } from "../support/story.ts";
import {
  createRandomUser,
  deleteUser,
  login,
  type User,
} from "../support/nextcloud.ts";
import { CalendarUser } from "./dsl/user.ts";
import { Server } from "./dsl/server.ts";
import { CalendarPage } from "./pages/CalendarPage.ts";

// Four layers (Dave Farley): test cases (the specs) are written in the domain
// language of the DSL (dsl/: server, user), which drives the system under test
// through protocol drivers (pages/ for the UI, support/caldav.ts and
// support/ical.ts for CalDAV). Specs use only server and user; every UI action
// of the DSL is a step of the test's story, with a screenshot.

interface Fixtures {
  /** A fresh Nextcloud account for this test */
  account: User;
  /** Protocol driver: CalDAV access to the user's calendars */
  caldav: CalDavClient;
  /** Protocol driver: the calendar app's UI, with the browser logged in to the account */
  calendar: CalendarPage;
  /** DSL: the user's calendars on the server, to seed and check data without the client */
  server: Server;
  /** DSL: the user of the calendar app: what they do and see */
  user: CalendarUser;
}

export const test = base.extend<Fixtures>({
  account: async ({ playwright, baseURL }, use) => {
    const admin = await playwright.request.newContext({ baseURL });
    const account = await createRandomUser(admin);
    await use(account);
    await deleteUser(admin, account);
    await admin.dispose();
  },
  caldav: async ({ playwright, baseURL, account }, use) => {
    const request = await playwright.request.newContext({ baseURL });
    await use(new CalDavClient(request, account));
    await request.dispose();
  },
  calendar: async ({ page, account }, use) => {
    // page.request shares the browser context's cookies
    await login(page.request, account);
    await use(new CalendarPage(page));
  },
  server: async ({ caldav, request, account }, use) => {
    await use(new Server(caldav, request, account));
  },
  user: async ({ calendar, server }, use) => {
    await use(new CalendarUser(calendar, server));
    // The outcome of the last UI action
    await takeScreenshot();
  },
});

export { expect } from "@playwright/test";
export { knownBug } from "../support/known-bug.ts";
export { nextWeek } from "./dsl/words.ts";

/** A checklist item that is not automated yet: listed in reports as skipped (fixme) */
export function todo(title: string): void {
  // eslint-disable-next-line playwright/expect-expect -- placeholder without a body
  test.fixme(title, () => {});
}
