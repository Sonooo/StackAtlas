FROM node:24.12.0-bookworm-slim@sha256:7326fb2dbdce998edd72140946851be64ef4a643e8715e138ca467e8e9d92c99 AS runtime
FROM ubuntu:24.04@sha256:541f4bc68ba6724c7bbf055e3f8e9fd1be134f690a5521a22e7904249ed82f09
COPY --from=runtime /usr/local/ /usr/local/
ENV ASTRO_TELEMETRY_DISABLED=1
WORKDIR /foundation
COPY package*.json .npmrc ./
COPY apps/portal/package.json apps/portal/
COPY packages/contracts/package.json packages/contracts/
COPY starters/taskflow/package*.json starters/taskflow/.npmrc starters/taskflow/
COPY starters/taskflow/api/package.json starters/taskflow/api/
COPY starters/taskflow/web/package.json starters/taskflow/web/
RUN node -v && npm -v && npm ci --no-fund && npm --prefix starters/taskflow ci --no-fund
COPY . .
RUN npm run validate && npm test && npm run build
