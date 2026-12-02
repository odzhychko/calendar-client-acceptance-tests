#!/usr/bin/env bash
# For CI: what `docker compose up -d --wait` does, but faster. Independent parts run
# in parallel, and what earlier runs built is reused:
#
# - NEXTCLOUD_IMAGE: registry tag of the Nextcloud image, named after the contents of
#   docker/nextcloud/. It is pulled; only if it does not exist yet is it built (and, in
#   GitHub Actions, pushed).
# - CALENDAR_BUILT=true: the calendar's build output was restored from a cache, so the
#   calendar is not built.
# - The Playwright image is pulled meanwhile, for `docker compose run --no-deps playwright`.
#
# Each part logs to its own file; the logs are printed once all parts are done.
set -euo pipefail

: "${NEXTCLOUD_IMAGE:?NEXTCLOUD_IMAGE must name the Nextcloud image to pull or build}"
CALENDAR_BUILT="${CALENDAR_BUILT:-false}"

cd "$(dirname "$0")/.."
logs="$(mktemp -d)"

nextcloud_image() {
	if docker pull --quiet "$NEXTCLOUD_IMAGE"; then
		return
	fi
	echo "==> $NEXTCLOUD_IMAGE not found, building it"
	docker build --tag "$NEXTCLOUD_IMAGE" \
		--label "org.opencontainers.image.source=${GITHUB_SERVER_URL:-https://github.com}/${GITHUB_REPOSITORY:-}" \
		docker/nextcloud
	if [ "${GITHUB_ACTIONS:-}" = true ]; then
		docker push "$NEXTCLOUD_IMAGE"
	fi
}

# Installing Nextcloud enables the calendar, which needs its composer dependencies
# but not its JavaScript: that only has to be built before the tests start
start_nextcloud() {
	if [ "$CALENDAR_BUILT" != true ]; then
		docker compose run --rm --no-TTY nextcloud-calendar-composer
	fi
	nextcloud_image
	docker compose up --detach --wait postgres
	docker compose up --detach --wait --wait-timeout 300 --no-deps nextcloud
}

build_calendar_js() {
	docker compose run --rm --no-TTY nextcloud-calendar-js
}

pull_playwright() {
	docker compose --profile test pull --quiet playwright
}

# Postgres first: it creates the compose network, which the parallel parts would
# otherwise all try to create at once
docker compose up --detach postgres

names=()
pids=()
# part <name> <function>: runs the function in the background, logging to $logs/<name>.log
part() {
	local name="$1" fn="$2"
	(
		start=$SECONDS
		"$fn"
		echo "==> $name done in $((SECONDS - start))s"
	) </dev/null >"$logs/$name.log" 2>&1 &
	names+=("$name")
	pids+=("$!")
}

part nextcloud start_nextcloud
if [ "$CALENDAR_BUILT" != true ]; then
	part calendar-js build_calendar_js
fi
part playwright-image pull_playwright

failed=()
for i in "${!pids[@]}"; do
	name="${names[$i]}"
	if wait "${pids[$i]}"; then status=ok; else status=FAILED; failed+=("$name"); fi
	echo "::group::$name ($status)"
	cat "$logs/$name.log"
	echo "::endgroup::"
done

if [ "${#failed[@]}" -gt 0 ]; then
	echo "Failed: ${failed[*]}" >&2
	exit 1
fi
