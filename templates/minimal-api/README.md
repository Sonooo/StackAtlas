# Minimal API (Zero-Docker Node 24 Starter)

A minimal, zero-dependency TypeScript REST API built on Node 24 built-ins (`node:http`, `node:sqlite`, `node:crypto`, `node:test`) with zero Docker and zero external runtime packages.

> Note: Node 24 emits `ExperimentalWarning: SQLite` for `node:sqlite`. Storage sits behind the `ItemStore` interface in `src/db.ts`, so moving to PostgreSQL (`pg`) is a single-file swap when you outgrow single-instance SQLite.

## Quick start

```sh
npm test
npm run dev
```

- Liveness: `GET http://127.0.0.1:3000/api/v1/health/live`
- Readiness: `GET http://127.0.0.1:3000/api/v1/health/ready`
- Items CRUD: `GET/POST /api/v1/items`, `GET/PATCH/DELETE /api/v1/items/:id`

## Environment variables

| Variable | Default | Notes |
|---|---|---|
| `PORT` | `3000` | HTTP listen port |
| `HOST` | `127.0.0.1` | Bind address (set `0.0.0.0` in containers) |
| `DATABASE_PATH` | `./data/items.sqlite` | Use `:memory:` for tests |
| `APP_ORIGIN` | `http://localhost:3000` | Required `https://` origin when `NODE_ENV=production` |
| `BODY_LIMIT_BYTES` | `65536` | Rejects larger JSON payloads with HTTP 413 |

See [ENHANCE.md](ENHANCE.md) for recommended next steps.
