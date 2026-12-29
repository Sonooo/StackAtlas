# TaskFlow feature map

Open each route on your StackAtlas host or append index.html in the extracted offline manual.

| ID | Capability | Recipe | Local source |
|---|---|---|---|
| C01 | TaskFlow workspace | /r/0.1.0/components/workspace/ | [.gitignore](.gitignore), [.env.example](.env.example), [.npmrc](.npmrc), [LICENSE](LICENSE), [api/package.json](api/package.json), [package-lock.json](package-lock.json), [package.json](package.json), [setup.ts](setup.ts), [tests/workspace.test.ts](tests/workspace.test.ts), [tests/sample.css](tests/sample.css), [tsconfig.json](tsconfig.json), [vitest.config.ts](vitest.config.ts), [web/package.json](web/package.json) |
| C02 | Local PostgreSQL with Compose | /r/0.1.0/components/compose/ | [compose.yaml](compose.yaml), [compose.override.yaml](compose.override.yaml), [db/bootstrap.sql](db/bootstrap.sql) |
| C03 | Connection pool and transactions | /r/0.1.0/components/db-pool/ | [api/src/db/pool.ts](api/src/db/pool.ts) |
| C04 | Schema migrations | /r/0.1.0/components/migrations/ | [db/migrate.ts](db/migrate.ts), [db/migrations/1700000000001_identity.sql](db/migrations/1700000000001_identity.sql), [db/migrations/1700000000002_projects.sql](db/migrations/1700000000002_projects.sql) |
| C05 | Development seed data | /r/0.1.0/components/seed/ | [db/seed/index.ts](db/seed/index.ts) |
| C06 | Express application | /r/0.1.0/components/api-core/ | [api/src/app.ts](api/src/app.ts) |
| C07 | Shared input validation | /r/0.1.0/components/validation/ | [shared/contracts/index.ts](shared/contracts/index.ts), [shared/contracts/openapi.ts](shared/contracts/openapi.ts) |
| C08 | Consistent REST errors | /r/0.1.0/components/api-errors/ | [api/src/errors/index.ts](api/src/errors/index.ts) |
| C09 | Account registration | /r/0.1.0/components/registration/ | [api/src/users/password.ts](api/src/users/password.ts) |
| C10 | Session lifecycle | /r/0.1.0/components/sessions/ | [api/src/sessions/index.ts](api/src/sessions/index.ts) |
| C11 | Project permissions | /r/0.1.0/components/project-roles/ | [api/src/access/index.ts](api/src/access/index.ts) |
| C12 | Projects and membership | /r/0.1.0/components/project-crud/ | [api/src/projects/index.ts](api/src/projects/index.ts) |
| C13 | Task lifecycle | /r/0.1.0/components/task-crud/ | [api/src/tasks/index.ts](api/src/tasks/index.ts) |
| C14 | Task filters and pagination | /r/0.1.0/components/task-query/ | [api/src/queries/index.ts](api/src/queries/index.ts) |
| C15 | Dashboard aggregation | /r/0.1.0/components/dashboard-data/ | [api/src/dashboard/index.ts](api/src/dashboard/index.ts), [api/src/server.ts](api/src/server.ts), [tests/integration/api.test.ts](tests/integration/api.test.ts) |
| C16 | Typed HTTP requests | /r/0.1.0/components/http-client/ | [web/src/http/client.ts](web/src/http/client.ts) |
| C17 | Responsive application shell | /r/0.1.0/components/app-shell/ | [web/src/layout/Shell.tsx](web/src/layout/Shell.tsx), [web/src/layout/style.css](web/src/layout/style.css) |
| C18 | Sign-up and sign-in forms | /r/0.1.0/components/auth-forms/ | [web/src/auth/Account.tsx](web/src/auth/Account.tsx) |
| C19 | Project dashboard | /r/0.1.0/components/dashboard/ | [web/src/dashboard/Dashboard.tsx](web/src/dashboard/Dashboard.tsx) |
| C20 | Project settings and members | /r/0.1.0/components/project-editor/ | [web/src/projects/Settings.tsx](web/src/projects/Settings.tsx) |
| C21 | Task editor | /r/0.1.0/components/task-editor/ | [web/src/tasks/editor/Editor.tsx](web/src/tasks/editor/Editor.tsx) |
| C22 | Task board and filters | /r/0.1.0/components/task-list/ | [web/src/tasks/list/Board.tsx](web/src/tasks/list/Board.tsx), [web/src/main.tsx](web/src/main.tsx), [web/index.html](web/index.html), [web/vite.config.ts](web/vite.config.ts), [dev.ts](dev.ts), [playwright.config.ts](playwright.config.ts), [tests/e2e/sign-in.spec.ts](tests/e2e/sign-in.spec.ts) |
| C23 | Request protection | /r/0.1.0/components/request-security/ | [api/src/security/index.ts](api/src/security/index.ts), [tests/integration/auth.test.ts](tests/integration/auth.test.ts) |
| C24 | Isolated database fixtures | /r/0.1.0/components/vitest-fixtures/ | [tests/database.ts](tests/database.ts), [tests/integration/fixture.ts](tests/integration/fixture.ts), [tests/integration/database.test.ts](tests/integration/database.test.ts) |
| C25 | Test collaboration in two browsers | /r/0.1.0/components/browser-tests/ | [tests/e2e/collaboration.spec.ts](tests/e2e/collaboration.spec.ts) |
| C26 | Build non-root application images | /r/0.1.0/components/containers/ | [ops/images/Dockerfile](ops/images/Dockerfile), [ops/images/web.conf](ops/images/web.conf), [.dockerignore](.dockerignore), [tests/container.ts](tests/container.ts), [README.md](README.md), [FEATURES.md](FEATURES.md) |
| C27 | Validate a clean checkout in Actions | /r/0.1.0/components/actions-ci/ | [.github/workflows/ci.yml](.github/workflows/ci.yml) |
| C28 | Deploy with TLS and restore PostgreSQL | /r/0.1.0/components/production-proxy/ | [ops/deploy/compose.yaml](ops/deploy/compose.yaml), [ops/deploy/tls.conf](ops/deploy/tls.conf), [ops/deploy/README.md](ops/deploy/README.md) |
