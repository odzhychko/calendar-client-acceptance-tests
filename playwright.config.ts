import { defineConfig, devices } from "@playwright/test";
import { existsSync, readFileSync } from "node:fs";
import { TIME_ZONE } from "./tests/support/dates.ts";

/** Ref (from .env) and checked-out commit of each system under test, for the reports */
function systemsUnderTest(): Record<string, string> {
  const env = Object.fromEntries(
    readFileSync(".env", "utf8")
      .split("\n")
      .map((line) => /^([A-Z_]+)=(.*)$/.exec(line.trim()))
      .filter((match) => match !== null)
      .map((match) => [match[1], match[2]]),
  );
  const head = (path: string) =>
    existsSync(`${path}/.git/HEAD`)
      ? readFileSync(`${path}/.git/HEAD`, "utf8").trim().slice(0, 12)
      : "not checked out";
  return {
    "Nextcloud server": `${env.NEXTCLOUD_SERVER_REF} (${head("sut/servers/nextcloud")})`,
    "Nextcloud Calendar": `${env.NEXTCLOUD_CALENDAR_REF} (${head("sut/clients/nextcloud-calendar")})`,
  };
}

export default defineConfig({
  testDir: "./tests",
  metadata: systemsUnderTest(),
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  // GitHub's runners have 4 CPUs, which Playwright would use only half of. The
  // tests mostly wait for Nextcloud, so 4 workers still speed them up
  workers: process.env.CI ? 4 : undefined,
  reporter: [
    ["list"],
    ["html", { open: "never" }],
    ["./tests/support/story-reporter.ts", { outputFolder: "story-report" }],
  ],
  use: {
    // http://nextcloud inside the compose network, the published port on the host
    baseURL: process.env.NEXTCLOUD_URL ?? "http://localhost:8080",
    // The calendar renders in the browser's time zone; keep it independent of the host.
    // Not UTC: the calendar shows a banner asking to set the time zone manually for UTC.
    timezoneId: TIME_ZONE,
    locale: "en-US",
    // Recording a trace slows every test down by about 10%. CI retries failed tests
    // once, so recording only the retry still gives each failure a trace
    trace: process.env.CI ? "on-first-retry" : "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
      },
    },
  ],
});
