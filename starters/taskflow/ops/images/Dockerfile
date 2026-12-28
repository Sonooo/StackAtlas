FROM node:24.12.0-bookworm-slim@sha256:7326fb2dbdce998edd72140946851be64ef4a643e8715e138ca467e8e9d92c99 AS runtime
WORKDIR /app
COPY package*.json .npmrc ./
COPY web/package.json web/
COPY api/package.json api/

FROM runtime AS dependencies
RUN npm ci --no-audit --no-fund
COPY . .

FROM dependencies AS client
RUN npm run build:web

FROM nginxinc/nginx-unprivileged:stable-alpine@sha256:f5116ed4606f3eb015dd4a8e28cb9b351476dc0ad4bc6e9f93b19cec130cdf03 AS web
COPY --from=client /app/web/dist /usr/share/nginx/html
COPY ops/images/web.conf /etc/nginx/conf.d/default.conf
USER 101
EXPOSE 8080

FROM runtime AS server-deps
RUN npm ci --omit=dev --workspace api --no-audit --no-fund

FROM runtime AS api
COPY --from=server-deps /app/node_modules ./node_modules
COPY api/src api/src
COPY shared shared
COPY db db
USER node
EXPOSE 3080
CMD ["node", "api/src/server.ts"]

FROM mcr.microsoft.com/playwright:v1.66.1-noble@sha256:6e51ecafc37cbc4a35e851b5610767561f89e7f0de7d2e91032b74a24f854199 AS tests
COPY --from=runtime /usr/local/ /usr/local/
COPY --from=dependencies --chown=pwuser:pwuser /app /app
WORKDIR /app
USER pwuser
CMD ["node","tests/container.ts"]
