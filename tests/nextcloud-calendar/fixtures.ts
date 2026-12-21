import { test as base } from "@playwright/test";
import { CalDavClient } from "../support/caldav.ts";
import { takeScreenshot } from "../support/story.ts";
import {
  createRandomUser,
  deleteUser,
  login,
  type User,
} from "../support/nextcloud.ts";
import { CalendarApp } from "./dsl/app.ts";
import { Server } from "./dsl/server.ts";
import { CalendarPage } from "./pages/CalendarPage.ts";

// Four layers (Dave Farley): test cases (the specs) are written in the domain
// language of the DSL (dsl/: server, app), which drives the system under test
// through protocol drivers (pages/ for the UI, support/caldav.ts and
// support/ical.ts for CalDAV). Specs use only server and app; every UI action
// of the DSL is a step of the test's story, with a screenshot.

interface Fixtures {
  /** A fresh user for this test */
  user: User;
  /** Protocol driver: CalDAV access to the user's calendars */
  caldav: CalDavClient;
  /** Protocol driver: the calendar app's UI, with the browser logged in as the user */
  calendar: CalendarPage;
  /** DSL: the user's calendars on the server, to seed and check data without the client */
  server: Server;
  /** DSL: the calendar app, as the user sees and uses it */
  app: CalendarApp;
}

export const test = base.extend<Fixtures>({
  user: async ({ playwright, baseURL }, use) => {
    const admin = await playwright.request.newContext({ baseURL });
    const user = await createRandomUser(admin);
    await use(user);
    await deleteUser(admin, user);
    await admin.dispose();
  },
  caldav: async ({ playwright, baseURL, user }, use) => {
    const request = await playwright.request.newContext({ baseURL });
    await use(new CalDavClient(request, user));
    await request.dispose();
  },
  calendar: async ({ page, user }, use) => {
    // page.request shares the browser context's cookies
    await login(page.request, user);
    await use(new CalendarPage(page));
  },
  server: async ({ caldav, request, user }, use) => {
    await use(new Server(caldav, request, user));
  },
  app: async ({ calendar, server }, use) => {
    await use(new CalendarApp(calendar, server));
    // The outcome of the last UI action
    await takeScreenshot();
  },
});

export { expect } from "@playwright/test";

/** A checklist item that is not automated yet: listed in reports as skipped (fixme) */
export function todo(title: string): void {
  // eslint-disable-next-line playwright/expect-expect -- placeholder without a body
  test.fixme(title, () => {});
}
