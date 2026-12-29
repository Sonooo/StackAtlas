# TaskFlow 0.1.0 · experimental candidate

## Docker quick start (10–20 minutes)

Use Linux containers with Docker Compose v2, free ports 8080 and 5432 and network access for the first build. Compare the published digest before extracting with `sha256sum taskflow-0.1.0.zip` or `Get-FileHash taskflow-0.1.0.zip`. Substitute your chosen filename. Stop on mismatch. Extract and enter the folder containing compose.yaml.

In a fresh directory only, generate a private .env. Never share it or reuse values. Use Bash with OpenSSL

```sh
umask 077
cp .env.example .env
while read -r field; do
  sed -i "s/^$field$/$field$(openssl rand -hex 24)/" .env
done < <(grep '_PASSWORD=$' .env.example)
```

Or PowerShell 7.4+

```powershell
Copy-Item .env.example .env
(Get-Content .env.example) -replace '_PASSWORD=$', { '_PASSWORD=' + [Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(24)) } | Set-Content .env -Encoding utf8NoBOM
```

Keep NODE_ENV=development and APP_ORIGIN=http://localhost:8080. In either shell run

```sh
docker compose up --build -d --wait
docker compose ps -a
```

Expect healthy db, api and web and migration exit 0. Open http://localhost:8080 and register, or run `docker compose run --rm seed` and sign in as owner@example.test with SEED_PASSWORD. Create a project and a task, filter by status, refresh and log out. Run the isolated tests and stop without deleting data

```sh
docker compose --profile test run --rm tests
docker compose --profile test down
```

Restart with `docker compose up -d --wait` and confirm the task survives. After source changes rebuild tests with `docker compose --profile test build tests`. Inspect `docker compose logs api migrate` locally for failures. For a busy port change WEB_PORT and APP_ORIGIN together or change DB_PORT. For rejected passwords restore the original .env for this volume. On migration failure stop writes and follow [recovery](ops/deploy/README.md). Never remove a volume to fix startup.

## Host development

With Node 24.12.0 and npm 11.6.2 run `npm ci` and, only if .env does not exist, `npm run setup`. Start only `docker compose up -d --wait db` then `npm run db:migrate` and `npm run dev`. Stop before using the full container stack. Run `npm run test:integration` and `npm run test:web` with Playwright Chromium installed via `npx --no-install playwright install chromium`.

See [feature map](FEATURES.md), [deployment](ops/deploy/README.md) and [license](LICENSE). Code is MIT. Original prose is CC BY 4.0 by StackAtlas contributors (https://creativecommons.org/licenses/by/4.0/).
