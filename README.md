# calendar-client-acceptance-tests

Acceptance tests for calendar clients. The servers they run against (currently Nextcloud) are
part of the test setup and may vary.

## Systems under test

The systems under test are shallow clones in `sut/` (gitignored), configured in [.env](.env):

| Path                             | Repository                | Ref                      |
| -------------------------------- | ------------------------- | ------------------------ |
| `sut/servers/nextcloud`          | `NEXTCLOUD_SERVER_REPO`   | `NEXTCLOUD_SERVER_REF`   |
| `sut/clients/nextcloud-calendar` | `NEXTCLOUD_CALENDAR_REPO` | `NEXTCLOUD_CALENDAR_REF` |

```sh
# Shallow-clone / update everything configured in .env (refs may be branches or tags)
./scripts/checkout.sh

# Build the calendar (composer + npm, in containers) and start the server
docker compose up -d --wait

# Tear down (config and data are tmpfs, so every start is a fresh install)
docker compose down
```

The server runs in a `php:8.3-apache` image with the extensions Nextcloud needs
([docker/nextcloud/Dockerfile](docker/nextcloud/Dockerfile)), with the server checkout mounted
read-only at `/var/www/html`. [docker/nextcloud/entrypoint.sh](docker/nextcloud/entrypoint.sh)
installs it, applies the same configuration as
[@nextcloud/e2e-test-server](https://github.com/nextcloud-libraries/nextcloud-e2e-test-server)
and enables the calendar, which is mounted at `apps-writable/calendar`. After changing the
Dockerfile, run `docker compose up -d --wait --build`.

Nextcloud uses a Postgres service; config, data and database are all tmpfs.

- Web UI / CalDAV: http://localhost:8080/index.php (`remote.php/dav`); URLs without `index.php` are not set up
- Users: `admin` / `admin`, `test` / `test`

## Tests

Playwright tests run in the official Playwright image (its tag in [compose.yaml](compose.yaml) must match
`@playwright/test` in [package.json](package.json)) against the compose stack:

```sh
docker compose up -d --wait               # the server must be running
docker compose run --rm playwright        # all tests; extra arguments go to `playwright test`
docker compose run --rm playwright edit-mode --repeat-each 3
```

Reports:

- `story-report/index.html`: every test as a story: its steps with a screenshot each, and for failures
  the failing step, the error and the page at failure. Open a story and go through the steps and
  stories with the arrow keys. Lists not-yet-automated cases too. The same stories as markdown, for
  reading in an editor: `story-report/README.md`.
- `playwright-report/`: Playwright's HTML report (`npx playwright show-report`)
- `test-results/`: traces of failed tests (`npx playwright show-trace <trace.zip>`); in CI only of
  the retry, as recording traces slows every test down

Tests document themselves through the DSL they are written in: every DSL call is a Playwright step
with a title in plain words, and every UI action gets a screenshot once its outcome shows. A story
lists the actions in order, each with its screenshot and the checks made after it.

### Publishing results

Test runs are published to GitHub Pages from the `docs/` folder on `main`
(Settings → Pages → Deploy from a branch → `main`, `/docs`). Pages can serve a branch only from
its root or `/docs`, hence the name.

The GitHub workflow publishes every run on `main`, passed or failed: it copies `story-report/`
to `docs/runs/<date>/`, regenerates the overview and pushes the result. Do not commit `docs/`
yourself; it is gitignored, and changes there do not trigger the workflow.

`docs/index.html` (the site's start page) shows the latest run and lists all published runs,
newest first, with the tested refs and commits; each run's page links back to it. Every run stays
in `docs/runs/` as an archive. `docs/README.md` lists the same runs for browsing the repository
on GitHub. Screenshots are JPEG to keep the repository small.

A run's page groups the tests in two blocks: the PR's testing checklist, and the tests beyond it,
where tests of known bugs are grouped by where the bug probably comes from (the branch, or main
too). Tests declare a known bug with `knownBug()` from `tests/support/known-bug.ts`.

To preview locally: `npm run publish-results` after a test run, then open `docs/index.html`.

Linting: ESLint (`typescript-eslint` with type information, `eslint-plugin-playwright`) and
Prettier with its default style:

```sh
npm run lint       # fails on any ESLint warning or unformatted file
npm run lint:fix   # applies ESLint fixes and formats
```

Layout:

- `tests/support/`: client-independent helpers: Nextcloud users and login, CalDAV, iCalendar builders,
  the story's screenshots and the story reporter
- `tests/nextcloud-calendar/`: Nextcloud Calendar tests
  - `fixtures.ts`: `server` (seed and check data without the UI) and `user` (the person using
    the calendar app, logged in to a fresh account per test)
  - `dsl/`: the language the specs are written in (Dave Farley's four layers: specs → DSL →
    drivers → system under test); specs call only the DSL
  - `pages/`: page objects, the UI driver under the DSL
  - `feat-edit-scope-before-editing/`: tests for that PR; its [README](tests/nextcloud-calendar/feat-edit-scope-before-editing/README.md)
    holds the PR description with the testing checklist numbered (`01-02`), one numbered spec per
    section, one test per item

The clones are plain gitignored checkouts rather than submodules: they are simpler to work with
(switching refs is a change to `.env`), and this repository uses SHA-256 objects, which cannot
reference the SHA-1 upstream repositories as submodules anyway.
