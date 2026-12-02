import { defineConfig, devices } from "@playwright/test";
import { existsSync, readFileSync } from "node:fs";
import { TIME_ZONE } from "./tests/support/dates.ts";
import type { SystemUnderTest } from "./tests/support/story-reporter.ts";

/** The systems under test as the reports show them: repository and ref from .env, checked-out commit */
function systemsUnderTest(): SystemUnderTest[] {
  const env = Object.fromEntries(
    readFileSync(".env", "utf8")
      .split("\n")
      .map((line) => /^([A-Z_]+)=(.*)$/.exec(line.trim()))
      .filter((match) => match !== null)
      .map((match) => [match[1], match[2]]),
  );
  const system = (name: string, prefix: string, path: string) => ({
    name,
    ref: env[`${prefix}_REF`] ?? "",
    commit: headCommit(path),
    repository: env[`${prefix}_REPO`]?.replace(/\.git$/, ""),
  });
  return [
    system(
      "Nextcloud Calendar",
      "NEXTCLOUD_CALENDAR",
      "sut/clients/nextcloud-calendar",
    ),
    system("Nextcloud server", "NEXTCLOUD_SERVER", "sut/servers/nextcloud"),
  ];
}

/** The commit checked out in a clone, without running git (not installed in the Playwright image) */
function headCommit(path: string): string | undefined {
  const git = `${path}/.git`;
  if (!existsSync(`${git}/HEAD`)) return undefined;
  const head = readFileSync(`${git}/HEAD`, "utf8").trim();
  const ref = /^ref: (.*)$/.exec(head)?.[1];
  if (!ref) return head;
  if (existsSync(`${git}/${ref}`)) {
    return readFileSync(`${git}/${ref}`, "utf8").trim();
  }
  // Refs of a fresh clone are packed: "<commit> <ref>" lines
  const packed = existsSync(`${git}/packed-refs`)
    ? readFileSync(`${git}/packed-refs`, "utf8")
    : "";
  return packed
    .split("\n")
    .map((line) => line.split(" "))
    .find(([, name]) => name === ref)?.[0];
}

export default defineConfig({
  testDir: "./tests",
  metadata: { systems: systemsUnderTest() },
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
