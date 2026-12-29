# create-stackatlas

Zero-AI CLI for scaffolding StackAtlas starter boilerplates, installing add-on modules, checking project health/drift, and reading tailored enhancement guides.

Requires **Node.js `>=22.13.0`**. Zero runtime dependencies.

## Usage

```sh
# Interactive picker
npx create-stackatlas

# Or via npm create
npm create stackatlas@latest my-app

# Scaffold directly
npx create-stackatlas my-api --stack minimal-api
npx create-stackatlas my-py-api --stack python-api
npx create-stackatlas my-app --stack taskflow

# List available stacks and add-ons
npx create-stackatlas list

# Enhance and diagnose an existing StackAtlas project
npx create-stackatlas add structured-logging
npx create-stackatlas doctor
npx create-stackatlas guide

# Offline usage against an extracted downloads directory
npx create-stackatlas my-api --stack minimal-api --registry ./r/0.1.0/downloads
```

## Available stacks (`v0.1.0`, experimental)

- **`taskflow`** — Full-stack modular monolith (React, TypeScript, Tailwind CSS, Express 5, PostgreSQL 17, Docker Compose, Vitest, Playwright)
- **`minimal-api`** — Zero-Docker Node 24 REST API (`node:http`, `node:sqlite`, `node:test`, JSON logging, probes)
- **`python-api`** — Zero-`pip-install` Python 3 stdlib REST API (`http.server`, `sqlite3`, `unittest`, JSON logging, probes)

## Available add-ons

- `structured-logging` — JSON logger, secret redaction, `requestId` Express middleware
- `audit-log` — Append-only PostgreSQL `audit_logs` migration & helpers
- `email-mailpit` — Local Mailpit Compose profile & header-safe mailer interface
- `s3-uploads` — MIME/size upload validator, UUID object keys & local MinIO profile
- `password-reset` — Single-use SHA-256 hashed reset token migration & helpers

## Security & Links

- All downloads are verified against SHA-256 checksums from `registry.json` and extracted with path-traversal protection.
- Docs & tools: https://stackatlas-sepia.vercel.app/r/0.1.0/cli/
- Source & issues: https://github.com/Sonooo/StackAtlas

## License

MIT (see [LICENSE](LICENSE)). Original StackAtlas prose documentation is CC-BY-4.0.
