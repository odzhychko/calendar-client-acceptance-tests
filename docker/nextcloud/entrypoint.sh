#!/usr/bin/env bash
# Installs the server checkout mounted (read-only) at /var/www/html, applies the
# configuration of @nextcloud/e2e-test-server's configureNextcloud(), enables
# the apps under test, then starts Apache.
set -euo pipefail

cd /var/www/html

# config/ and data/ are tmpfs, owned by root when mounted
chown www-data:www-data config data
chmod 0770 config data
rm -f /tmp/setup-done

occ() { su www-data -s /bin/sh -c "php occ $*"; }

# Postgres may outlive this container (e.g. `docker compose up --force-recreate nextcloud`):
# start from an empty database so every start is a fresh install
php -r '
$db = new PDO("pgsql:host=postgres;dbname=postgres", "nextcloud", "nextcloud");
$db->exec("DROP DATABASE IF EXISTS nextcloud WITH (FORCE)");
$db->exec("CREATE DATABASE nextcloud");
'

occ maintenance:install --admin-user=admin --admin-pass=admin \
	--database=pgsql --database-host=postgres --database-name=nextcloud \
	--database-user=nextcloud --database-pass=nextcloud
su www-data -s /bin/sh -c "OC_PASS=test php occ user:add --password-from-env -- test"
occ config:system:set trusted_domains 1 --value='*'
occ config:system:set loglevel --value=0

# APCu, as @nextcloud/e2e-test-server does
occ config:system:set memcache.local --value='\\OC\\Memcache\\APCu'
occ config:system:set memcache.distributed --value='\\OC\\Memcache\\APCu'
occ config:system:set hashing_default_password --value=true --type=boolean

# Stable language/locale/theme, as in configureNextcloud()
occ config:system:set default_language --value=en
occ config:system:set force_language --value=en
occ config:system:set default_locale --value=en_US
occ config:system:set force_locale --value=en_US
occ config:system:set enforce_theme --value=light

# No example event in new users' calendars; tests create their own data
occ config:app:set dav create_example_event --value=false --type=boolean

cp /setup/apps.config.php config/apps.config.php
chown www-data:www-data config/apps.config.php

occ --version
for app in ${NEXTCLOUD_APPS:-calendar}; do
	occ app:enable --force "$app"
done
occ app:list --enabled | grep -E "^\s+- (${NEXTCLOUD_APPS// /|}):"

touch /tmp/setup-done
echo "Nextcloud is ready"

# Server log on stdout
touch data/nextcloud.log
chown www-data:www-data data/nextcloud.log
tail -F data/nextcloud.log &

exec apache2-foreground
