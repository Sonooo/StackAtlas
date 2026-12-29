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

FROM nginxinc/nginx-unprivileged:mainline-alpine-slim@sha256:a8cb0f33d51fa107c96fd2bd3a71aaf564ec131e9d2bdf8700944f0ed8b170d7 AS web
USER root
RUN apk add --no-cache busybox=1.37.0-r35 busybox-binsh=1.37.0-r35 ssl_client=1.37.0-r35 libcrypto3=3.5.10-r0 libssl3=3.5.10-r0 musl=1.2.6-r3 musl-utils=1.2.6-r3 zlib=1.4-r0
COPY --from=client /app/web/dist /usr/share/nginx/html
COPY ops/images/web.conf /etc/nginx/conf.d/default.conf
USER 101
EXPOSE 8080

FROM runtime AS server-deps
RUN npm ci --omit=dev --workspace api --no-audit --no-fund

FROM node:24.12.0-alpine@sha256:c921b97d4b74f51744057454b306b418cf693865e73b8100559189605f6955b8 AS musl-node
FROM alpine:3.24.4@sha256:f59abe656b692d901e184be3445e084786602108599d2a51d229c0f5a48c71bf AS api
RUN apk add --no-cache busybox=1.37.0-r35 busybox-binsh=1.37.0-r35 ssl_client=1.37.0-r35 libcrypto3=3.5.10-r0 libssl3=3.5.10-r0 libstdc++=15.2.0-r5 libgcc=15.2.0-r5
WORKDIR /app
COPY --from=musl-node /usr/local/bin/node /usr/local/bin/node
COPY package.json ./
COPY api/package.json api/
COPY --from=server-deps /app/node_modules ./node_modules
COPY api/src api/src
COPY shared shared
COPY db db
USER 65532
EXPOSE 3080
CMD ["node", "api/src/server.ts"]

FROM mcr.microsoft.com/playwright:v1.66.1-noble@sha256:6e51ecafc37cbc4a35e851b5610767561f89e7f0de7d2e91032b74a24f854199 AS tests
COPY --from=runtime /usr/local/ /usr/local/
COPY --from=dependencies --chown=pwuser:pwuser /app /app
WORKDIR /app
USER pwuser
CMD ["node","tests/container.ts"]
