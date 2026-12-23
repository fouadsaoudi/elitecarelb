FROM composer:2 AS vendor
WORKDIR /app
COPY . .
RUN composer install --no-dev --no-scripts --no-interaction --prefer-dist

FROM node:24-alpine AS assets
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
RUN npm ci
COPY vite.config.js ./
COPY resources resources
RUN npm run build

FROM dunglas/frankenphp:1-php8.5
WORKDIR /app
RUN mv "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini"
COPY . .
COPY --from=vendor /app/vendor vendor
COPY --from=assets /app/public/build public/build
RUN mkdir -p storage/app storage/logs storage/framework/cache/data storage/framework/sessions storage/framework/views \
    && chown -R www-data:www-data storage bootstrap/cache /data /config
USER www-data
# The seeder only adds missing services, so it is safe on every start.
CMD touch "$DB_DATABASE" \
    && php artisan migrate --force --no-interaction \
    && php artisan db:seed --force --no-interaction \
    && php artisan optimize --no-interaction \
    && exec frankenphp run --config /etc/frankenphp/Caddyfile --adapter caddyfile
