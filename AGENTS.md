# AGENTS.md

Acceptance tests for calendar clients. The first client is Nextcloud Calendar, tested
against a Nextcloud server; other clients and servers may follow. See [README.md](README.md)
for how to run everything.

## Layout

- `.env`: repositories and refs (branch or tag) of the systems under test, host port, `HOST_UID`/`HOST_GID`
- `scripts/checkout.sh`: shallow-clones the systems under test into `sut/` (gitignored)
  - `sut/servers/nextcloud`: nextcloud/server, with its `3rdparty` submodule
  - `sut/clients/nextcloud-calendar`: nextcloud/calendar
- `compose.yaml`: builds the calendar (composer + npm containers), runs Nextcloud and Postgres,
  and the `playwright` service (profile `test`) that runs the tests
- `docker/nextcloud/`: `php:8.3-apache` image with the PHP extensions Nextcloud needs, and the
  entrypoint that installs and configures Nextcloud on every start (system settings in
  `system.config.json`, applied with one `occ config:import`: every `occ` call boots Nextcloud)
- `scripts/ci-start-services.sh`: CI's faster `docker compose up -d --wait`, in two phases:
  `prepare` (started in the background before the systems under test are checked out) starts
  Postgres and pulls the images, `start` builds the calendar and starts Nextcloud. Runs the parts
  in parallel, pulls the Nextcloud image from GHCR (tagged with a hash of the files built into it,
  built and pushed when missing) and skips the calendar build when the workflow restored it from
  the Actions cache (keyed on the calendar commit and `compose.yaml`)
- `scripts/publish-results.ts`: publishes the last run's `story-report/` to `docs/runs/<date>/`
  (its index page linking back to the overview) and regenerates the overview of all runs,
  `docs/index.html` (the site's start page) and `docs/README.md`
- `ideas.md`: test cases to follow up later, per suite; add new ideas there while testing
- `docs/`: published test runs, served by GitHub Pages from `main` (`/docs`); old runs are kept
  as an archive. Only the GitHub workflow commits here (it is gitignored locally); never commit
  or edit `docs/` by hand
- `tests/support/`: client-independent helpers: users and login, CalDAV, iCalendar, dates,
  the `Story` step helper and the story reporter (`story-reporter.ts`, its HTML pages in
  `story-html.ts`, how it groups tests in `story-groups.ts`), `knownBug()` (`known-bug.ts`)
- `tests/nextcloud-calendar/`: fixtures, page objects (`pages/`) and one folder per PR under test
  - `feat-edit-scope-before-editing/`: its `README.md` is the PR description with the testing
    checklist numbered; subfolders `exploratory/`, `bugs/` and `ideas/` (see Test suites)

## Commands

```sh
./scripts/checkout.sh                          # clone/update sut/ from .env
docker compose up -d --wait                    # build the calendar, start Nextcloud
docker compose up -d --wait --build            # after changing docker/nextcloud/Dockerfile
docker compose run --rm playwright [args]      # run tests, args go to `playwright test`
npm run publish-results                        # local preview of publishing (CI publishes)
npm run lint                                   # ESLint (no warnings allowed) + Prettier check
npm run lint:fix
npx tsc --noEmit
```

Tests only run in the Playwright container (browsers are not installed on the host).
Reports: `story-report/README.md` (start here; markdown, for reading in an editor), `story-report/index.html`
(the same stories as HTML step viewers, as published on GitHub Pages), `playwright-report/`, `test-results/`.

## Writing tests

- **Tests must read top to bottom without looking elsewhere.** Put each test's data inline
  (`vevent({ summary, date, from, to, rrule })`); do not share event definitions between tests.
- **Dates are in the current week** (`thisWeek("monday")`, `addDays()` from `tests/support/dates.ts`)
  so a manual tester can reproduce a test by opening the calendar's week view. Times are
  wall-clock times in the browser's time zone.
- **Recurring events are daily by default**, e.g. Monday to Friday of the current week
  (`rrule: "FREQ=DAILY;COUNT=5"`), so one screenshot of the week view shows the first, the
  changed and the other occurrences. Use weekly events only where the weekday matters.
  Pick one occurrence with its date: `calendar.event("Team sync", wednesday)`.
- **Page objects** (`tests/nextcloud-calendar/pages/`) hold all locators and UI interactions;
  specs only call them. Prefer role-based locators.
- **Every user-visible step is a `story.step(title, body)`**: a Playwright step followed by a
  screenshot. Phrase titles as what the user does or sees ('Click "Edit" — the editor opens directly').
  Every step gets a screenshot; the story reporter turns them into `story-report/`.
- **Seed data over CalDAV** (`caldav` fixture) rather than through the UI under test, unless
  creating it is what the test is about.
- **Verify results both in the UI and over CalDAV**: assert what the user sees (grid, popover) in
  a story step, then check the stored data with the `caldav` fixture. Match events by SUMMARY
  (`caldav.findEvents`), not by counting all events.
- Each test gets a fresh user (`user` fixture, created and deleted through the provisioning API).
- Explore unknown UI with a throwaway spec that logs `ariaSnapshot()` before writing page objects;
  delete it afterwards.

## Test suites

How a suite is organized depends on what it tests; future suites may differ.

### `tests/nextcloud-calendar/feat-edit-scope-before-editing/`

Tests for a PR with a testing checklist in its description (the folder's `README.md`).

- **One test per checklist item.** Sections and items are numbered in checklist order: spec files
  `01-non-recurring-events.spec.ts`, describe `01 Non-recurring events`, test `01-02 <item text>`.
  The README carries the same numbers.
- Items not automated yet are `todo("02-03 …")`, which registers a `test.fixme`.
- `exploratory/`: exploratory sessions, one spec per session (`01-drag-and-resize.spec.ts`), its
  charter and findings in a comment at the top. Their stories show what was tried. They assert
  only behavior that is right; where something is wrong, the step title says what happens and
  the bug gets its own test in `bugs/`.
- `bugs/`: one spec per bug found (`01-series-moved-to-another-weekday.spec.ts`), failing until
  it is fixed. A comment at the top describes the bug, its cause in the code, and whether the PR
  introduced it.
- `ideas/`: automated cases from `ideas.md`, one spec per section there (`01-entire-series.spec.ts`).
  Like checklist items, they assert the right behavior; once automated, a case leaves `ideas.md`.
- A test that fails because of a bug in the PR stays failing (no `test.fail()`): its story is the
  bug report. Mark it with `knownBug(origin, summary)` as the test's details
  (`test("…", knownBug("base", "…"), async (…) => …)`): `"branch"` if the PR probably introduced
  the bug, `"base"` if main probably has it too, judged from the code. The summary says what
  goes wrong, in one sentence.
- The story report (`tests/support/story-groups.ts`) shows two blocks: **PR testing checklist**
  (the numbered specs, by section) and **Beyond the checklist**: tests of known bugs grouped by
  origin ("probably new in the branch", "probably also on main"), then `bugs/` without a known
  bug, `ideas/` and `exploratory/`. Checklist tests with a known bug stay in the checklist and
  show the bug under their title.

## Environment facts and pitfalls

- This repository uses **SHA-256 git objects**; the upstream repos are SHA-1 and cannot be
  submodules. The clones in `sut/` are plain checkouts managed by `scripts/checkout.sh`
  (also simpler to work with). In GitHub Actions, `actions/checkout` only works with
  `GIT_DEFAULT_HASH: sha256` set in the workflow.
- The server checkout is mounted **read-only**; `config/` and `data/` are tmpfs, so every
  `docker compose up` is a fresh install. `checkout.sh` pre-creates mountpoints in the checkout
  so Docker does not create them as root.
- **URLs need `index.php/`** (`/index.php/apps/calendar/…`, `/index.php/login`): pretty URLs would
  need the `.htaccess` rewrite block that `occ` cannot write to the read-only checkout.
- **Postgres, not SQLite**: SQLite fails with "database is locked" when tests create users in parallel.
- Nextcloud's **example event** for new users is turned off in the entrypoint
  (`dav` `create_example_event`).
- The entrypoint **recreates the Postgres database** before installing, so recreating only the
  `nextcloud` container also gives a fresh install.
- Seeded events are stored in **Europe/Berlin with a VTIMEZONE**: the editor shows times in the
  event's own time zone, so UTC events would show different times than the grid.
- The browser runs in **Europe/Berlin**: with UTC the calendar shows a banner asking to set the
  time zone, which covers the screenshots. The **week view runs Sunday to Saturday** (en-US).
- The Playwright image tag in `compose.yaml` must match `@playwright/test` in `package.json`.
- In the popover, both "Edit" variants are buttons named "Edit"; the menu variant has
  `aria-haspopup="menu"`. Menus render outside the dialog.
- The host disk has run full before; Docker builds then fail with "No space left on device".

## Code style

Prettier defaults, ESLint with `typescript-eslint` (type-checked, `no-floating-promises`) and
`eslint-plugin-playwright`. Run `npm run lint:fix` before committing.

## Commits

End commit messages with an `Assisted-by:` trailer naming the tool and model, e.g.

```
Assisted-by: Claude Code:claude-opus-5-5
```

Do not add `Co-Authored-By` lines for AI assistants.
