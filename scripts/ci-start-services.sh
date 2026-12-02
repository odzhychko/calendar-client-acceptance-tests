#!/usr/bin/env bash
# For CI: what `docker compose up -d --wait` does, but faster. Independent parts run
# in parallel, and what earlier runs built is reused. Two phases:
#
#   ci-start-services.sh prepare   needs only this repository, not sut/: run it in the
#                                  background before checking out the systems under test
#   ci-start-services.sh start     after the checkout: builds the calendar and starts
#                                  Nextcloud, waiting for what `prepare` provides
#
# prepare: starts Postgres, gets the Nextcloud image and pulls the Playwright image
# (for `docker compose run --no-deps playwright`).
# - NEXTCLOUD_IMAGE: registry tag of the Nextcloud image, named after its build files.
#   It is pulled; only if it does not exist yet is it built (and, in GitHub Actions, pushed).
#
# start: installs the calendar's composer dependencies, then starts Nextcloud; builds the
# calendar's JavaScript meanwhile.
# - CALENDAR_BUILT=true: the calendar's build output was restored from a cache, so the
#   calendar is not built.
#
# Each part logs to its own file; `start` prints all logs once everything is done and
# fails if any part of either phase failed.
set -euo pipefail

: "${NEXTCLOUD_IMAGE:?NEXTCLOUD_IMAGE must name the Nextcloud image to pull or build}"
CALENDAR_BUILT="${CALENDAR_BUILT:-false}"

cd "$(dirname "$0")/.."
# Shared by both phases: logs, and <part>.status with each finished part's exit code
state="${RUNNER_TEMP:-/tmp}/ci-services"

# part <name> <function>: runs the function in the background, logging to $state/<name>.log
part() {
	local name="$1" fn="$2"
	(
		start=$SECONDS
		# Not `"$fn" || status=$?`: that would turn off `set -e` inside the function
		set +e
		(
			set -e
			"$fn"
		)
		status=$?
		echo "==> $name done in $((SECONDS - start))s (exit $status)"
		echo "$status" >"$state/$name.status"
	) </dev/null >"$state/$name.log" 2>&1 &
}

# await <name>: waits until the part has finished; fails if it failed
await() {
	local name="$1"
	for _ in $(seq 1200); do
		if [ -f "$state/$name.status" ]; then
			return "$(cat "$state/$name.status")"
		fi
		sleep 0.5
	done
	echo "Timed out waiting for $name" >&2
	return 1
}

# --- prepare ------------------------------------------------------------------

# Postgres first: it creates the compose network, which the other parts would
# otherwise all try to create at once
postgres() {
	docker compose up --detach postgres
}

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

pull_playwright() {
	docker compose --profile test pull --quiet playwright
}

prepare() {
	rm -rf "$state"
	mkdir -p "$state"
	part postgres postgres
	await postgres || true # the other parts can start anyway; `start` reports the failure
	part nextcloud-image nextcloud_image
	part playwright-image pull_playwright
	wait
}

# --- start --------------------------------------------------------------------

# Installing Nextcloud enables the calendar, which needs its composer dependencies
# but not its JavaScript: that only has to be built before the tests start
start_nextcloud() {
	if [ "$CALENDAR_BUILT" != true ]; then
		docker compose run --rm --no-TTY nextcloud-calendar-composer
	fi
	await nextcloud-image
	docker compose up --detach --wait postgres
	docker compose up --detach --wait --wait-timeout 300 --no-deps nextcloud
}

build_calendar_js() {
	docker compose run --rm --no-TTY nextcloud-calendar-js
}

start() {
	# The compose network must exist before the parts below use it
	await postgres || true
	parts=(postgres nextcloud-image playwright-image nextcloud)
	part nextcloud start_nextcloud
	if [ "$CALENDAR_BUILT" != true ]; then
		part calendar-js build_calendar_js
		parts+=(calendar-js)
	fi

	failed=()
	for name in "${parts[@]}"; do
		if await "$name"; then status=ok; else status=FAILED; failed+=("$name"); fi
		echo "::group::$name ($status)"
		cat "$state/$name.log"
		echo "::endgroup::"
	done

	if [ "${#failed[@]}" -gt 0 ]; then
		echo "Failed: ${failed[*]}" >&2
		exit 1
	fi
}

case "${1:-}" in
prepare) prepare ;;
start) start ;;
*)
	echo "Usage: $0 prepare|start" >&2
	exit 2
	;;
esac
