# Satu Dockerfile untuk semua image. Target: api, migrate, web.
FROM node:24-alpine AS base
WORKDIR /repo
COPY package.json package-lock.json tsconfig.base.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY db/package.json db/

FROM base AS build
RUN npm ci --no-audit --no-fund
COPY apps apps
RUN npm run build

FROM base AS api
ENV NODE_ENV=production
RUN npm ci --omit=dev --workspace apps/api --no-audit --no-fund
COPY --from=build /repo/apps/api/dist apps/api/dist
USER node
CMD ["node", "apps/api/dist/server.js"]

FROM base AS migrate
RUN npm ci --omit=dev --workspace db --no-audit --no-fund
COPY db db
USER node
CMD ["npm", "run", "migrate", "--workspace", "db"]

FROM nginxinc/nginx-unprivileged:stable-alpine AS web
COPY infra/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /repo/apps/web/dist /usr/share/nginx/html
