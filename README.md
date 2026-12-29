# StackAtlas

**Build anything. Ship independently.**

M2 connects the 28-recipe catalog, the interactive demo and the TaskFlow starter. The catalog runs without a database. TaskFlow uses its own npm lock, React client, Express API and PostgreSQL database. No AI key or subscription is required. Recipes are experimental until reviewed.

## Prerequisites

Install Node **24.12.0** and npm **11.6.2**. Check `node -v` and `npm -v`. Use Docker with Linux containers and Compose v2 for TaskFlow and integration tests. Initial installs require registry access. Commands work in PowerShell and POSIX shells.

## Explore the portal

Run at the StackAtlas root.

~~~sh
npm ci
npm run dev
~~~

Open [StackAtlas](http://localhost:4321/) or the printed URL. Browse by category, use / to focus search or follow the [TaskFlow build guide](http://localhost:4321/r/0.1.0/starters/taskflow/). Local keyword matching covers names, descriptions, IDs, technologies and tags. Use the [wizard](http://localhost:4321/r/0.1.0/wizard/) to review files and generate a named experimental ZIP. To use Pagefind and the [offline download](http://localhost:4321/r/0.1.0/offline/), run `npm run build` then `npm exec -w @stackatlas/portal -- astro preview --port 4321` with the dev server stopped. Set STACKATLAS_ORIGIN to the approved HTTPS portal origin at build time for replacement links. Without it, the manual points to GitHub Releases. Restart Astro after changing source files outside the app.

## Start TaskFlow

Use another terminal. Run the following from the repository root for a **fresh** installation. If `starters/taskflow/.env` already exists, skip setup. It refuses to overwrite existing credentials.

~~~sh
cd starters/taskflow
npm ci
npm run setup
docker compose up -d --wait db
npm run db:migrate
npm run db:seed
npm run dev
~~~

1. Setup generates distinct random database and demo secrets in an ignored local file. The default ports are 5432 and 8080. For a conflict set `DB_PORT` and `APP_ORIGIN` in `.env` before starting Compose and the client. Keep the exact host, scheme and port when opening the site. Do not share the file.
2. Open the printed URL (default [localhost:8080](http://localhost:8080/)). Create an account, or use `owner@example.test` and the locally generated `SEED_PASSWORD`. The optional seed adds a shared project and three tasks. Repeating it preserves user edits.
3. Open a private window and sign in as `member@example.test` with the same local seed password. Edit a task. Refresh the owner's dashboard and check the counts. Owners manage membership in **Project settings & members**. Access is checked on each request.
4. Stop development servers with Ctrl+C. In the TaskFlow directory use `docker compose down` to stop PostgreSQL while retaining the named volume. Restart with `docker compose up -d --wait db` then `npm run dev`. Back up your database before any schema upgrade. Do not delete volumes to fix credential errors.

For connection problems check `docker compose ps`, the port override, and `/api/v1/health/ready` on the printed origin. Postgres initializes passwords once per volume. Changing the local file alone does not rotate database roles. The development proxy and test fixtures are for loopback use. For Docker-only startup see the [starter README](starters/taskflow/README.md). The separate [TLS deployment guide](starters/taskflow/ops/deploy/README.md) is pending independent VM rehearsal.

## Verify the milestone

From the repository root with Docker running, install both independent locks and both matching browsers. On Ubuntu use `npx --no-install playwright install --with-deps chromium firefox` for system libraries.

~~~sh
npm ci
npm --prefix starters/taskflow ci
npx --no-install playwright install chromium firefox
npm run verify:release
~~~

| Working directory | Command | Evidence |
|---|---|---|
| Root | `npm run validate` | Formatting, lint, strict TypeScript, recipe structure, dependency graph, ownership and hashes |
| Root | `npm test` | Catalog coverage and standalone starter toolchain tests |
| Root | `npm run build` then `npm run test:e2e` | Static pages under `apps/portal/dist/`, discovery, accessibility and isolated C01 reconstruction |
| Starter | `npm run test:db`, `npm run test:auth`, `npm run test:api` | Individual database, access and domain checkpoints against fresh Postgres |
| Starter | `npm run test:integration` | All three suites sequentially in a disposable Compose project |
| Starter | `npm run build` and `npm run build:web` | Strict type check and Vite client bundle |
| Starter | `npm run openapi` | Generate the development OpenAPI 3.1 request specification in `dist/openapi.json` from the shared schemas |
| Starter | `npm run test:web` | Real two-session Playwright flow with separate database and temporary host on port 18180 |

The [CI workflow](.github/workflows/foundation.yml) runs both audits and the milestone suite. The command name `verify:release` is the planned CI interface. Passing M2 checks does not approve production deployment.

## Maintain recipes

Edit canonical source in `starters/taskflow/`. Keep each recipe's file list and [ownership profile](catalog/taskflow-m2.json) synchronized. Follow the [metadata contract](packages/contracts/schema.ts) and [workspace example](content/components/workspace/index.md). Preserve LF text. Run `npm run format` before reviewing changed source, then `node packages/contracts/refresh.ts` only after checking the ownership delta and credentials. Inspect the resulting hashes and rerun validation. Never bypass a drift error by blindly accepting new content.

After the static build, `npm run test:manual` assembles five checkpoints from raw downloads in a temporary folder. `npm run test:delivery` exercises the ZIP with Compose, ports 18089 and 18449, and OpenSSL (Git for Windows or Linux). Run these sequentially. Both use disposable projects. Build outputs are in `apps/portal/dist/r/0.1.0/downloads/`. Never treat a candidate checksum as release approval.

See [M2 evidence](docs/milestones/M2.md), the [BRD](BRD.md), [agent guidelines](AGENTS.md), [M1 evidence](docs/milestones/M1.md), [API guide](docs/taskflow-api.md) and [license](LICENSE.md).
