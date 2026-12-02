<?php
// Same layout as @nextcloud/e2e-test-server: apps under test live in apps-writable
$CONFIG = [
	'apps_paths' => [
		[
			'path' => '/var/www/html/apps',
			'url' => '/apps',
			'writable' => false,
		],
		[
			'path' => '/var/www/html/apps-writable',
			'url' => '/apps-writable',
			'writable' => true,
		],
	],
];
