# syntax=docker/dockerfile:1
FROM node:24.22-alpine@sha256:116b800c3754b440ee0aa3ed2f20f5bf3d99a554bfd9adeea09ea8017f6e85f5 AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY index.html vite.config.js ./
COPY scripts ./scripts
COPY src ./src
COPY assets ./assets
COPY public ./public
# The page shows its own workflow config, so the build needs it.
COPY .github/workflows/ci.yml ./.github/workflows/ci.yml
RUN npm run build

FROM nginx:1.30.9-alpine-slim@sha256:2192246648c6f5e77d39051cc572201eca0eb006a4bad0347eeab4768415b682
# Pick up security fixes released after the base image was built, then let
# nginx run without root: a writable pid file and cache folder, no user switch.
RUN apk upgrade --no-cache \
  && sed -i -e '/^user /d' -e 's,^pid .*,pid /tmp/nginx.pid;,' /etc/nginx/nginx.conf \
  && chown -R 101:101 /var/cache/nginx
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
USER 101
# Stop the build here if the config is wrong.
RUN nginx -t
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s CMD wget -q --spider http://127.0.0.1:8080/ || exit 1
