#!/usr/bin/env bash
# Shallow-clone (or update) the systems under test configured in .env into sut/.
#
# Plain gitignored clones instead of submodules: simpler to work with, and this
# repository's SHA-256 objects cannot reference SHA-1 upstreams as submodules.
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
set -a; . "$root/.env"; set +a

# checkout <repo> <ref (branch or tag)> <destination>
checkout() {
	local repo="$1" ref="$2" dest="$3"
	if [ -d "$dest/.git" ]; then
		echo "==> Updating $dest to $ref"
		git -C "$dest" remote set-url origin "$repo"
		git -C "$dest" fetch --quiet --depth 1 origin "$ref"
		git -C "$dest" -c advice.detachedHead=false checkout --quiet --force --detach FETCH_HEAD
	else
		echo "==> Cloning $repo ($ref) into $dest"
		mkdir -p "$(dirname "$dest")"
		git -c advice.detachedHead=false clone --quiet --depth 1 --branch "$ref" "$repo" "$dest"
	fi
	git -C "$dest" submodule update --quiet --init --depth 1
	git -C "$dest" log --oneline -1
}

checkout "$NEXTCLOUD_SERVER_REPO" "$NEXTCLOUD_SERVER_REF" "$root/sut/servers/nextcloud"
checkout "$NEXTCLOUD_CALENDAR_REPO" "$NEXTCLOUD_CALENDAR_REF" "$root/sut/clients/nextcloud-calendar"

# Mountpoints inside the (read-only) server checkout, created here so Docker
# does not create them as root. Both paths are in the server's .gitignore.
mkdir -p "$root/sut/servers/nextcloud/data" "$root/sut/servers/nextcloud/apps-writable/calendar"
