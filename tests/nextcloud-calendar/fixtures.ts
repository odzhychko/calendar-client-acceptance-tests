import { test as base } from "@playwright/test";
import { CalDavClient } from "../support/caldav.ts";
import { Story } from "../support/story.ts";
import {
  createRandomUser,
  deleteUser,
  login,
  type User,
} from "../support/nextcloud.ts";
import { CalendarPage } from "./pages/CalendarPage.ts";

interface Fixtures {
  /** A fresh user for this test */
  user: User;
  /** CalDAV access to the user's calendars, to seed and check data without the UI */
  caldav: CalDavClient;
  /** The calendar app, with the browser logged in as the user */
  calendar: CalendarPage;
  /** Steps with screenshots, written as a story by the story reporter */
  story: Story;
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
  story: async ({ page }, use, testInfo) => {
    await use(new Story(page, testInfo));
  },
});

export { expect } from "@playwright/test";

/** A checklist item that is not automated yet: listed in reports as skipped (fixme) */
export function todo(title: string): void {
  // eslint-disable-next-line playwright/expect-expect -- placeholder without a body
  test.fixme(title, () => {});
}
