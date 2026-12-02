# PHP + Apache runtime for the Nextcloud server checkout in sut/servers/nextcloud,
# which is mounted at /var/www/html. The image contains no Nextcloud code; the
# setup scripts in this folder are mounted at /setup (see compose.yaml).
FROM php:8.3-apache

COPY --from=mlocati/php-extension-installer /usr/bin/install-php-extensions /usr/local/bin/

# Required and recommended extensions not already in the base image
RUN install-php-extensions \
		apcu \
		bcmath \
		exif \
		gd \
		gmp \
		intl \
		opcache \
		pdo_pgsql \
		pcntl \
		sysvsem \
		zip

COPY php.ini /usr/local/etc/php/conf.d/nextcloud.ini
COPY apache.conf /etc/apache2/conf-enabled/nextcloud.conf
RUN a2enmod headers rewrite env dir mime
