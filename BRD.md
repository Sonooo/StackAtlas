# StackAtlas Business Requirements Document

**Build anything. Ship independently.**

Proposed baseline 1.0 · Product, engineering, documentation and QA · First release: StackAtlas Full-Stack Starter with TaskFlow

## 1. Executive summary and business case

Developers can lose access to AI coding assistants through cost, policy, outages or unreliable results. Documentation often explains individual APIs while leaving the reader to reconcile incompatible examples, connect files and discover deployment prerequisites. These gaps increase setup time and make it difficult to audit or reproduce a working system.

StackAtlas will publish versioned, tested source alongside the instructions needed to understand, adapt, operate and replace it. Developers can start with a working application, inspect any part, or assemble the same application by hand. Discovery, verification, generation and maintenance must remain usable without inference, embeddings, prompts, model credentials or a subscription.

**First investment decision.** Fund one complete path from search to a deployed task manager. Expand only when independent developers can reproduce that path. This document specifies planned behavior and targets. No implementation, cost or test result is assumed.

### 1.1 Objectives and personas

| ID | Primary user and constraint | Outcome | Evidence |
|---|---|---|---|
| O1 | Maya, junior developer unfamiliar with backend setup | Find a compatible recipe and understand its output | Timed discovery and manual build |
| O2 | Luis, independent developer with limited connectivity | Start locally quickly and keep instructions available | Clean-room install and offline drill |
| O3 | Priya, technical lead in an AI-restricted team | Audit dependencies, permissions and releases | Source map, CI evidence and deployment rehearsal |
| O4 | Sam, maintainer reviewing external contributions | Update one source without creating divergent examples | Automated drift detection and review turnaround |

The public catalog is the acquisition channel. Successful reuse and repeat contributions are the business outcomes. Keep core materials anonymously accessible. No account, hosted IDE, remote execution service or managed application hosting is required.

## 2. Scope and sequencing

**Priority convention.** P0 requirements are mandatory for general availability (GA). P1 follows validation. P2 requires a separate investment decision. Unless marked otherwise, sections 3–12 specify P0. Proposed implementation choices may change through a recorded architecture decision and corresponding changes to tests and documentation.

### 2.1 Full product capability map

| ID | Coverage over time |
|---|---|
| V01 Frontend | HTML, CSS, JavaScript, TypeScript, React, Next.js, Angular, Vue, Svelte, Tailwind CSS, Bootstrap, React Native, Flutter |
| V02 Backend | Node.js, Express, NestJS, Python, FastAPI, Django, Flask, Java, Spring Boot, .NET, Go, PHP, Rust |
| V03 Data | PostgreSQL, MySQL, MongoDB, SQLite, Redis, DynamoDB |
| V04 Interfaces and architecture | REST, GraphQL, WebSockets, gRPC, microservices, event-driven systems, serverless applications |
| V05 Delivery | Docker, Kubernetes, Terraform, Ansible, Helm, GitHub Actions, Jenkins, GitLab CI, Linux, Nginx |
| V06 Cloud | AWS, Azure, Google Cloud |
| V07 Engineering | Testing, security, design patterns, logging, monitoring, performance, system design |

Every supported stack should offer a technology guide, runnable components, starter, design decisions, test strategy and development, deployment and maintenance playbooks. Prioritize authentication, authorization, RBAC, CRUD, pagination, search, forms, dashboards, APIs, migrations, testing, security and deployment first. Add file uploads, email, payments, caching, queues and WebSockets in subsequent libraries with provider-specific tests and failure guidance.

### 2.2 Release boundary

| Area | P0 deliverable | Deferred |
|---|---|---|
| Catalog | English landing page, four categories, 28 release candidates with a floor of 25 verified reusable components and all required capabilities | Other stacks, localization, community library federation |
| Starter | One locked React + TypeScript + Tailwind CSS, Node.js + Express + TypeScript, PostgreSQL, Docker Compose profile | Alternative packages, arbitrary module selection, cross-stack synthesis |
| Application | TaskFlow, personal accounts with shared projects and two project roles, REST, seed data, GitHub Actions, Vitest, Playwright, one Linux deployment path | SSO, password recovery, invitations by email, teams, attachments, billing, live collaboration |
| Reading | Static content, local search, previews, manual path, downloadable offline library | Installable PWA, user collections, synchronized progress |
| Operations | GitHub contributions, static publication, tested containers and guided deployment | Automatic deployment to customer infrastructure |

No separately deployed StackAtlas API or database in P0. TaskFlow owns its own server and data. A first install can require internet access to obtain packages and images. Offline reading must require neither installation nor connectivity after extraction.

## 3. Functional requirements and information architecture

### 3.1 Public routes

Use `/r/{release}/` as the immutable content root. The landing page links to the current release. Relative internal links preserve the selected release. Stable IDs survive title changes.

| Page under root unless absolute | Responsibilities |
|---|---|
| `/` | Tagline, primary search, browse categories, build TaskFlow, download now, offline access and trust statement |
| `docs/` and `docs/{category}/{technology}/` | Frontend, Backend, Database and DevOps navigation, prerequisites, topics, version selector and component count |
| `search/` | Query, filter chips, result counts, reset, ranked matches and empty state |
| `components/{id}/` | Verification badge, supported versions, source tree, copy/download, setup, expected output, tests, troubleshooting and related links |
| `starters/taskflow/` | Feature map, architecture, screenshots, prerequisites, release size, checksum, quick start and manual route |
| `wizard/` | Select profile, name project, review locked plan, generate and verify |
| `playbooks/{slug}/` | Ordered build, deploy, upgrade and recovery instructions with checkpoints |
| `offline/` | Bundle sizes, release date, extraction, integrity and refresh instructions |
| `contribute/` and `releases/` | GitHub links, review policy, license, changelog, advisories, support status and migration guides |

### 3.2 Interaction contracts

| ID | Required behavior and acceptance |
|---|---|
| FR01 | Every component is reachable in at most four link activations from home. Provide breadcrumbs, previous/next steps and a mobile navigation drawer. Direct links restore the same release and heading. |
| FR02 | Search titles, IDs, aliases, tags, headings, prose and source filenames locally. Rank exact ID/title first, then title or alias matches, then body relevance. Break ties by ID. Treat queries as plain text. Support keyboard submission and browser history. |
| FR03 | Combine values within one facet by OR and across category, technology, major version, tag, type and status by AND. Default to verified items. Serialize filters in the URL. Zero matches show active constraints, clear-all and browse links. Unsupported versions display alternatives without switching silently. |
| FR04 | Show syntax-highlighted selectable code, language and target path. Copy raw block or entire file without line numbers. Announce success only after clipboard confirmation. On denial select text and show keyboard instructions. Download exact file bytes or a component archive with dependency list and notices. |
| FR05 | Show required and optional dependencies, incompatible versions, reverse usage, alternatives and the relevant TaskFlow step. Distinguish tested tuples from declared ranges. Never label an untested combination verified. |
| FR06 | Provide interactive task form and filter examples using bundled mock data. Show input, resulting state and reset. Use a sandboxed frame with scripts only, no network, same-origin privilege or persistent data. Provide static input/output equivalents. |
| FR07 | Each playbook states prerequisites, estimated time, working directory, commands, expected results, recovery and next step. Destructive steps require an explicit warning, backup procedure and confirmation. |
| FR08 | Provide a direct canonical ZIP independently of the wizard. Both paths show release, byte size, integrity details, license, setup and test commands. Handle failed downloads with retry and preserved selections. |
| FR09 | Offer system, light and dark themes with local preference and system fallback. Reflow at 320 CSS pixels, confine horizontal scrolling to wide content, retain visible focus and readable code in both themes. |
| FR10 | Every page links to its exact source revision, an edit proposal and a GitHub issue form prefilled with ID and release. Instruct reporters to omit secrets and use private disclosure for vulnerabilities. |
| FR11 | Block external requests in the acceptance harness except explicit user navigation and declared build registries. Search, reading, preview, copy, generation, tests and runtime must work without AI services, API tokens or third-party analytics. |

### 3.3 Later workflows

- **FR12 · P1.** Bookmark by ID and release, create named ordered collections, remove duplicates, import/export versioned JSON and restore after reload. Use IndexedDB, offer clear-data and flag missing or retired entries. Sync is optional P2 with explicit consent.
- **FR13 · P1.** Publish curated learning paths with prerequisites, ordered lessons, runnable checkpoints, progress and resume/reset. A missing prerequisite links to remediation. Retired lessons retain a replacement link.
- **FR14 · P1.** Add an installable offline reader as defined in section 10. P2 advanced assembly must retain the same provenance, conflict reporting and test gates as P0.

### 3.4 User journey

```mermaid
flowchart TD
    A[Search or browse] --> B[Choose release and inspect component]
    B --> C{Build route}
    C --> D[Download canonical TaskFlow]
    C --> E[Configure wizard]
    E --> F{Plan valid?}
    F -->|No| E
    F -->|Yes| D2[Download named project]
    C --> G[Follow manual playbook]
    D --> H[Start Compose and verify]
    D2 --> H
    G --> H
    H --> I{Tests pass?}
    I -->|No| J[Open linked troubleshooting step]
    J --> H
    I -->|Yes| K[Deploy and smoke test]
    K --> L[Monitor, update or report issue]
    B --> M[Save offline bundle]
    M --> G
```

## 4. Architecture and technology decisions

```mermaid
flowchart LR
    A[Contributor PR] --> B[Git repository]
    B --> C[Isolated validation and tests]
    C --> D[Approved release build]
    D --> E[Static HTML and Pagefind index]
    D --> F[Locked manifest and source packs]
    D --> G[Offline library and TaskFlow ZIP]
    E --> H[Static origin and CDN]
    F --> H
    G --> H
    H --> I[Browser reader and local wizard]
    I --> J[Extracted TaskFlow workspace]
    J --> K[Compose or Linux host]
    K --> L[React assets and reverse proxy]
    L --> M[Express API]
    M --> N[(PostgreSQL)]
```

### 4.1 Portal framework comparison

| Candidate | Fit | Trade-off |
|---|---|---|
| **[Astro with React islands](https://docs.astro.build/en/concepts/islands/)** | Static articles with selective hydration for search, preview controls and wizard | Build release navigation and version routing explicitly |
| [Docusaurus](https://docusaurus.io/docs/versioning) | Built-in documentation versions and React ecosystem | Snapshot copies require care when source and recipes evolve independently |
| [Next.js static export](https://nextjs.org/docs/app/guides/static-exports) | Shared React conventions and future application routes | Export restricts server-dependent features and adds little value for this static release |

**ADR01.** Choose Astro, strict TypeScript, Markdown with YAML front matter, JSON Schema validation via Ajv, Shiki build-time highlighting and [Pagefind filters](https://pagefind.app/docs/filtering/). Use a small exact-match lookup ahead of Pagefind. Package local fonts, icons and search assets. Reserve MDX for trusted, reviewed layouts. Disallow executable contributor content.

**ADR02.** Use npm workspaces, Node.js 24 LTS as the proposed baseline ([release schedule](https://nodejs.org/en/about/previous-releases)), React 19, Vite, Tailwind CSS 4, Express 5, Zod, node-postgres, PostgreSQL 17, SQL migrations via node-pg-migrate, Docker Compose v2, Vitest, Supertest, Playwright and axe-core. Validate these major lines together in M0. Record exact supported patches, npm version, browser builds, image digests and transitive lockfiles before publishing. Reject unsupported versions. Use shared request schemas and publish OpenAPI 3.1 from the same contracts.

**ADR03.** Share a pure TypeScript planner and pinned ZIP writer between Node CI and a browser worker. Host the site on Cloudflare Pages with immutable large objects on an S3-compatible origin behind the same domain. Keep a portable static export for Nginx. Use GitHub Actions for validation and deployment, GHCR for reference images. No paid search, hosted database or always-on compute for the portal. Consider a backend only for opt-in sync or moderation after a separate privacy and cost review.

### 4.2 Proposed repository layout

```text
apps/portal/                   Astro routes, layouts, theme, assets
content/components/<id>/       index.md, metadata, examples, test references
content/playbooks/             assemble, deploy, maintain, recover
content/starters/taskflow/     feature map and quick start
packages/contracts/            catalog schemas and validation
packages/planner/              resolver, file mapping and ZIP writer
packages/publisher/            docs, search, offline and provenance builds
starters/taskflow/             canonical runnable workspace, own npm lock
  web/src/                     React features and styles
  api/src/                     Express routes, services and repositories
  shared/                      validation and API contracts
  db/                          migrations and development fixtures
  ops/                         proxy, Dockerfiles and deployment guide
  tests/                       integration and browser journeys
  .github/workflows/           exported project CI
catalog/                       release locks, ownership map and aliases
tests/                         portal, planner and clean-room fixtures
.github/workflows/             platform validation and release
```

Keep the starter an independent npm workspace outside the portal workspace globs. Its root contains Compose files, README, example environment, lockfile, licenses and project metadata. Generate excerpts and archives from canonical files at one commit. Never maintain a second handwritten copy.

## 5. Catalog contract and content governance

### 5.1 Taxonomy and schema

**CG01.** Use stable lowercase kebab-case IDs with no embedded release numbers. Assign one primary category (`frontend`, `backend`, `database`, `devops`), multiple controlled technology slugs, capability tags and aliases. Content types are guide, component, snippet, starter, pattern and playbook. A snippet references a named source region and cannot count independently toward the component floor. Store metadata as YAML validated against a versioned JSON Schema. Reject unknown fields and duplicate IDs within a release.

| Required fields | Type and rule |
|---|---|
| `schemaVersion, id, title, summary, type, category` | Positive integer, stable slug, nonempty strings and controlled enums |
| `technologies, tags, aliases, useCases, prerequisites` | String arrays. Technologies, tags and use cases require at least one value. Explicitly list tools and prior steps. |
| `version, supports, testedProfile` | Component SemVer, technology-to-version-range map, immutable exact lock ID for verified content |
| `requires, optional, conflicts` | Arrays of component ID and SemVer range pairs. Empty arrays allowed. |
| `related, alternatives, usedBy` | Resolvable ID arrays. Document rationale when no alternative exists. |
| `files, excerpts, assets` | Starter-relative POSIX paths, source regions and media descriptors with alt text. Release builder attaches size and SHA-256 per file. |
| `steps, tests, expected` | Ordered references to setup sections, approved test IDs and observable results. Never run arbitrary commands from metadata. |
| `owner, license, provenance, revision` | Review team, SPDX expression, source/attribution records and build-injected Git SHA |
| `status, verifiedAt, evidence, replacedBy` | Lifecycle enum, UTC timestamp, immutable CI evidence reference and successor ID. Nullable only where inapplicable. |

**CG02.** Every component page must contain purpose, use cases, supported versions, prerequisites, dependency list, complete working source and directory tree, installation commands, safe environment examples, configuration, integration sequence, usage and expected output, automated tests with verification commands, security notes, common errors and fixes, compatible components, alternatives, owner, license and last verified date. Show direct dependencies needed to run in a minimal fixture. Explain absent configuration explicitly. Fail publication for missing sections, placeholder implementations, broken anchors, stale excerpts or unreferenced files.

**CG03.** A release lock records profile, release ID, schema and generator versions, component versions, package locks, image digests, source revision, normalized file modes and hashes, test evidence and archive digests. Distinguish component SemVer from upstream versions. Breaking contracts increment major, compatible additions minor, corrections patch. Never overwrite published artifacts. Keep the current and previous minor maintained for at least 90 days after supersession unless withdrawn for safety.

### 5.2 Contribution and maintenance

1. **CG04.** Open a GitHub issue describing user need, target profile, ownership and provenance. Branch from main. Submit source, tests, metadata, documentation and regenerated evidence together. Include reproduction steps, expected output, linked issue, screenshots for UI and migration notes for breaking changes.
2. **CG05.** Run schema, links, license, secret, dependency, static analysis, build and behavioral checks. Require independent CODEOWNER approval. Authentication, permissions, migrations, workflows and deployment changes also require a second security or operations reviewer. Dismiss stale approvals and protect main.
3. **CG06.** Use MIT for original distributable code and CC BY 4.0 for original prose, subject to owner approval before first contribution. Mark embedded code separately. Require contributor sign-off, SPDX identifiers, attribution and third-party notices. Reject unknown rights, incompatible licenses and copied material without permission. Include notices in all exports.
4. **CG07.** New entries start experimental, visibly labeled and excluded from defaults. Promote only after review and passing evidence. Recheck weekly, on dependency changes and before release. Open weekly grouped update PRs. Mark outdated on failure, upstream end-of-support or evidence older than 30 days. Remove from new plans until rerun.
5. **CG08.** Deprecation requires a reason, replacement or documented limitation, migration path and intended removal date. Preserve cited URLs with warnings. For confirmed dangerous artifacts withdraw downloads, invalidate CDN entries, list affected hashes and publish remediation. Maintain a fresh status overlay on archived pages and check it before online generation. Offline copies display verification date and advise checking the advisory page before deployment.

## 6. Deterministic starter and manual assembly

| ID | Decision rule |
|---|---|
| W01 | Select TaskFlow and an available verified release. Show required technologies and exact versions read-only. Accept project slug matching `^[a-z][a-z0-9-]{2,39}$`, reject trailing hyphens and reserved Windows device names. Default `taskflow`. No passwords or arbitrary file inputs. |
| W02 | Resolve required roots against the selected lock only. Recursively include required dependencies, intersect ranges, check platform constraints and conflicts in both directions. Include optional items only when explicitly selected by the profile. No registry access or automatic upgrades. |
| W03 | Reject missing, cyclic, unverified, withdrawn or incompatible nodes. Report the dependency chain, required and supplied versions and a link to a compatible profile. Example: a component requiring Express 4 with locked Express 5 blocks export. |
| W04 | Topologically order nodes with lexical ID tie-breaks. Each destination has one owner. Reject absolute paths, parent traversal, symlinks, case-folded collisions and duplicate writes. Shared files belong to the base component. Reject unknown substitutions. |
| W05 | Show ordered components, licenses, prerequisites, output tree and size before generation. Verify source hashes against the published manifest. On failure abort, identify the file, offer a fresh fetch and never emit a partial ZIP. |
| W06 | Substitute only the root folder and project name in `stackatlas.json`. Keep npm names, lockfile and runtime settings unchanged. Generate a manifest of inputs and file hashes excluding itself. Sort paths by UTF-8 bytes, fix ZIP timestamps to 1980-01-01 UTC, use stored entries, fixed modes, UTF-8 and repository LF text. Preserve binary bytes. |
| W07 | Same lock, generator and slug must yield byte-identical archives across CI and supported browsers. Default output must match the canonical ZIP digest. Changing the slug changes only approved fields and derived integrity metadata. Provide cancel, retry and direct download fallback. |

**W08.** The manual playbook begins in an empty folder. Each step links to owned files, their destinations, dependent recipes and test commands. Supply individual raw files and copyable text, including dotfiles, locks and workflows. Provide a per-step file comparison against the manifest, without needing the wizard. Manual and generated workspaces must have identical canonical file hashes excluding generated provenance and enclosing directory. No hidden scaffolding, external tutorial or starter ZIP may be needed for manual assembly.

## 7. TaskFlow component and feature map

**TF01.** Each row is a reusable unit with its own documentation, primary source, verification fixture and independently stated integration contract. IDs below are route slugs at `components/{id}/`. Generate bidirectional links from the starter feature map, playbook, exported README and `FEATURES.md` to release-pinned pages and offline equivalents. Each feature page lists all contributing IDs. Examples of owned paths follow. The ownership manifest must cover the complete tree.

| ID / slug | Category and primary location | Required result and verification |
|---|---|---|
| C01 `workspace` | DevOps · root npm files | Locked install and strict TypeScript build succeed |
| C02 `compose` | DevOps · `compose.yaml` | Health-ordered services start and retain data on restart |
| C03 `db-pool` | Database · `api/src/db` | Parameterized queries and rollback release connections |
| C04 `migrations` | Database · `db/migrations` | Empty and previous schemas reach target once |
| C05 `seed` | Database · `db/seed` | Two runs produce one fixture set and no production writes |
| C06 `api-core` | Backend · `api/src/app.ts` | REST routing, liveness and readiness reflect database availability |
| C07 `validation` | Backend · `shared/contracts` | Unknown fields and invalid dates return field errors |
| C08 `api-errors` | Backend · `api/src/errors` | Uniform safe errors include correlation ID |
| C09 `registration` | Backend · `api/src/users` | Registration stores password hash and rejects duplicate email |
| C10 `sessions` | Backend · `api/src/sessions` | Login rotates session and logout prevents reuse |
| C11 `project-roles` | Backend · `api/src/access` | Project-scoped role checks deny cross-project reads and writes |
| C12 `project-crud` | Backend · `api/src/projects` | Owner creates, reads, edits and removes a project |
| C13 `task-crud` | Backend · `api/src/tasks` | Members manage tasks within authorized project |
| C14 `task-query` | Database · `api/src/queries` | Combined search, status, priority, date and pagination return stable results |
| C15 `dashboard-data` | Backend · `api/src/dashboard` | Counts exclude inaccessible projects and completed overdue tasks |
| C16 `http-client` | Frontend · `web/src/http` | Typed requests handle expiry, validation and network retry |
| C17 `app-shell` | Frontend · `web/src/layout` | Accessible responsive navigation and theme persistence |
| C18 `auth-forms` | Frontend · `web/src/auth` | Register, login, logout and redirect with accessible errors |
| C19 `dashboard` | Frontend · `web/src/dashboard` | Empty state and count links open matching views |
| C20 `project-editor` | Frontend · `web/src/projects` | Owner controls, membership and deletion confirmation work |
| C21 `task-editor` | Frontend · `web/src/tasks/editor` | Create, edit, clear due date and delete with confirmation |
| C22 `task-list` | Frontend · `web/src/tasks/list` | URL filters, paging, reset and no-results state work |
| C23 `request-security` | Backend · `api/src/security` | Origin enforcement, rate limits, headers and body caps reject invalid requests |
| C24 `vitest-fixtures` | DevOps · `tests/integration` | Isolated real PostgreSQL fixtures clean up after failure |
| C25 `browser-tests` | DevOps · `tests/e2e` | Playwright completes two-user journey |
| C26 `containers` | DevOps · `ops/images` | Reproducible multi-stage builds run as non-root |
| C27 `actions-ci` | DevOps · `.github/workflows` | Clean checkout tests, builds and scans both images |
| C28 `production-proxy` | DevOps · `ops/deploy` | TLS routing, smoke checks, backup and restore rehearsal pass |

**TF02. Manual build order.** Publish the following checkpoints with complete files for each group. Use the resolved dependency order within a group. C01 includes all workspace package manifests, lockfiles, environment examples and scoped scripts from the start. C02 includes the development override for loopback DB access. Follow OPS01 steps 1–2 for environment setup, omitting ZIP verification on the manual path. Target only the database service until step 5. C06 exports an app factory accepting route modules. Early tests instantiate it with only the available modules. C15 owns the complete API bootstrap and C22 owns the assembled client entry point. Use the development proxy on port 8080 and stop it before starting the containerized web service.

| Step | Add | Exit evidence |
|---|---|---|
| 1. Foundation | C01–C05 | `npm ci`, `docker compose up -d --wait db`, `npm run db:migrate` and `npm run db:seed` succeed with local environment configured |
| 2. Identity | C06–C11, C23–C24 | `npm run test:auth` proves registration, login, session rejection and policy checks |
| 3. Domain | C12–C15 | `npm run test:api` proves CRUD, isolation, filters and counts |
| 4. Client | C16–C22 | `npm run test:web` and `npm run dev` show a working dashboard |
| 5. Delivery | C25–C28 | Full quick start, browser tests, container build, deployment and restore pass |

### 7.1 Minimum dependency edges

**TF08.** Each group on the left requires the entries on the right. Expand groups into individual edges in the catalog. Add direct imports discovered by validation. All 28 units are mandatory profile roots. Dependency edges describe integration prerequisites, while the five checkpoints describe when to run tests.

| Consumers | Required predecessors |
|---|---|
| C01 | None |
| C02, C07, C08, C16, C17, C23, C26 | C01 |
| C03, C04 | C02 |
| C05, C24 | C03, C04 |
| C06 | C03, C07, C08, C23 |
| C09, C10 | C04, C06 |
| C11 | C10 |
| C12, C14 | C11 |
| C13 | C12, C14 |
| C15 | C09, C12, C13 |
| C18 | C09, C10, C16, C17 |
| C19, C20, C21 | C15, C16, C17 |
| C22 | C18, C19, C20, C21 |
| C25 | C05, C22, C24 |
| C27 | C25, C26 |
| C28 | C02, C26 |

## 8. TaskFlow behavior, persistence and API

### 8.1 Product rules

- **TF03.** Registration requires email, display name (1–80 trimmed characters) and password. Redirect to login on success. Login opens dashboard. Logout clears private UI state and returns to login. Expiry redirects to login. Never persist credentials in browser storage.
- **TF04.** Any authenticated user may create a project and becomes its sole owner. Owners edit project details, delete projects and add/remove registered members by exact email. Members can view projects and perform all task operations. No ownership transfer or self-removal of owner. Revoking membership affects the next request.
- **TF05.** Dashboard shows accessible projects with per-project total, open, completed and overdue counts. Open means todo or in_progress. Overdue means open with due date before today's UTC date. Count links open the project task list with equivalent constraints. Empty dashboard offers project creation.
- **TF06.** Projects require a name (1–100) and optional description (0–2000). Tasks require title (1–160), optional description (0–5000), status `todo|in_progress|done` default todo, priority `low|medium|high` default medium and nullable due date `YYYY-MM-DD`. Trim descriptive text. Allow any status transition and past dates. Treat dates as calendar values without timezone conversion.
- **TF07.** Provide routes `/register`, `/login`, `/dashboard`, `/projects/{id}` and `/projects/{id}/tasks/{taskId}`. Keep filter state on back navigation. Show loading, empty, pending, success and recoverable failure states. Disable repeated submissions. Retain non-sensitive edits after failure. Never silently replay a mutation. Confirm project deletion with project name and affected task count.

### 8.2 Logical database model

**DB01.** Use UUID primary keys except where indicated, UTC timestamptz audit fields, required fields unless nullable, database check constraints mirroring the API and forward-only numbered transactional migrations. Never edit a released migration.

| Table | Columns and constraints | Indexes and deletion |
|---|---|---|
| users | id, email normalized lowercase unique, display_name, password_hash, created_at, updated_at | Restrict deletion of owners. No account deletion endpoint in MVP. |
| sessions | token_hash PK, user_id FK, created_at, last_seen_at, expires_at | Index user and expiry, cascade on user removal, purge expired hourly |
| projects | id, owner_id FK users, name, description default empty, created_at, updated_at | Index owner_id. Owner role derived from owner_id. |
| project_members | project_id FK, user_id FK, added_at, composite PK | Reverse index user_id/project_id. Cascade on project or member deletion. Exclude owner in service transaction. |
| tasks | id, project_id FK, title, description default empty, status, priority, due_date nullable, created_by FK users, created_at, updated_at | Cascade project deletion. Index (project_id, created_at, id) and (project_id, status, priority, due_date). |

**DB02.** Check project access and resource identity within the scoped query or mutation transaction. Task ID must belong to path project. Lock project row during membership changes and destructive mutations. Use last committed update for simultaneous edits. Aggregate dashboard counts in one scoped query. Seed one owner, one member, one shared project and three tasks, one of each status and priority, including an overdue open task. Use reserved `.test` emails and locally supplied passwords. Seed is opt-in, idempotent and refused outside development/test.

### 8.3 REST contract

**API01.** Prefix `/api/v1`. JSON UTF-8, camelCase properties, UUID identifiers, ISO UTC timestamps. Single successes return `{data: resource}`, collections `{data: [], meta: {page, pageSize, total}}`. Return 200 for reads and updates, 201 with Location for creates except registration, 204 without body for deletes and logout. All routes require a session except register, login, public configuration and probes. `P` below means `/projects/{projectId}`.

| Method and path | Input | Result and access |
|---|---|---|
| GET `/health/live`, `/health/ready` | None | Minimal status, 503 if database or schema unavailable on readiness |
| POST `/auth/register` | email, displayName, password | 201 with id, email, displayName and no session or Location header. Disabled registration returns 403. |
| POST `/auth/login`, POST `/auth/logout`, GET `/auth/me` | Login takes email/password. Others empty. | Login returns 200, user and cookie. Logout invalidates session. Me returns user. |
| GET `/dashboard` | page, pageSize | Project summaries with id, name, role, total, open, completed, overdue |
| GET, POST `/projects` | Paging or name, description | List accessible projects or create as owner |
| GET, PATCH, DELETE `P` | Partial project fields for PATCH | Detail includes role. Writes owner only. Delete cascades. |
| GET, POST `P/members`, DELETE `P/members/{userId}` | Paging or exact email | Owner only. List public user fields of members, add existing user or revoke. |
| GET, POST `P/tasks` | Query below or TF06 task fields | Owner and members list or create |
| GET, PATCH, DELETE `P/tasks/{taskId}` | Partial task fields for PATCH | Owner and members read, update or delete. Explicit null clears dueDate. |

**API02.** Return project and task fields from DB01 excluding internal credentials and session data. Derive creator and owner server-side. Reject empty patches, immutable fields, invalid IDs and unknown keys. Lists default to page 1, pageSize 20 (1–100), newest created first then ID ascending, members by added_at then user ID. Out-of-range pages return empty data. Task filters AND together literal case-insensitive title/description substring `q` (1–100), status, priority, inclusive `dueFrom`/`dueTo` and `bucket=open|completed|overdue`. Null dates fail date filters. Reject reversed bounds. Reset page on filter changes.

**API03.** Errors return `{error: {code, message, fields, requestId}}` with a field-to-message map, empty when irrelevant. Use 400 malformed request, 401 missing/expired session or invalid credentials, 403 disallowed action for known members or invalid origin, 404 missing or inaccessible resource, 409 duplicate account/membership, 413 oversized body, 415 wrong media type, 422 invalid fields, 429 throttled with Retry-After, 500 unexpected failure and 503 unavailable. Never expose stack traces or SQL. Publish sample requests, responses and role tests for every operation.

## 9. Security and production operations

These are proposed release controls. Review the threat model at M0 and before GA, covering untrusted contributions, malicious archives, stale offline code, account abuse, cross-project access and supply-chain changes.

| ID | Enforced control | Verification |
|---|---|---|
| SEC01 | Normalize and validate email up to 254 characters. Permit passwords of 15–128 characters including spaces and Unicode without trimming. Use Argon2id with unique salts and at least 19 MiB memory, two iterations and parallelism one. Never log passwords. Follow [OWASP password storage guidance](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html). | Inspect stored fixture and logs. Wrong and unknown login return identical public errors. |
| SEC02 | Use opaque 32-byte random tokens, store only SHA-256 digests server-side, rotate on login, invalidate on logout, expire after 30 minutes idle or 12 hours absolute. Production cookie `__Host-taskflow` is Secure, HttpOnly, SameSite=Lax, Path=/ without Domain. Separate local-only cookie for loopback HTTP. See [OWASP sessions](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html). | Replay expired and revoked sessions, inspect flags, ensure production refuses insecure configuration. |
| SEC03 | Serve UI and API on one origin. Require exact trusted Origin and a custom `X-TaskFlow-Request: 1` header on unsafe methods including login. Reject absent or mismatched values. Require JSON for bodies, limit to 64 KiB, disable cross-origin access. See [OWASP CSRF guidance](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html). | Reject cross-site requests and disallowed preflights. Verify proxy forwarding. |
| SEC04 | Deny by default on every resource. Bind SQL parameters, allowlist sorting, render user input as text. Limit login and registration to 10 attempts per IP per 15 minutes and API traffic to 120 requests/minute per IP on the single instance. Trust only configured reverse proxy. | Exercise role matrix, untrusted input, forged headers and rate boundaries. Revisit shared limits before horizontal scaling. |
| SEC05 | Require HTTPS in production, security headers including CSP with restricted script sources, frame restrictions and nosniff, HSTS after TLS validation and no-store on private responses. Keep secrets out of client bundles, examples, ZIPs and Git. Run with separate migration and runtime DB privileges. | Inspect headers, run secret scans and assert runtime cannot alter schema. |
| SEC06 | Isolate fork checks without secrets or write tokens. Pin actions by full commit SHA and images by digest. Use read-only permissions by default, protected deployment environments and short-lived credentials. Follow [GitHub secure use](https://docs.github.com/en/actions/reference/security/secure-use). | Verify workflow permissions and prevent untrusted code from running in privileged contexts. |

### 9.1 Local executable contract

**OPS01.** The exported README must implement the following command interface. These are deliverables for the build team. The primary path needs Docker Engine with Compose v2, ports 8080 and available local storage. Host npm scripts additionally require the locked Node/npm pair. Publish tested minimum Docker versions and hardware in M0. Validate Ubuntu x86-64 and Windows 11 with Docker Desktop Linux containers. Provide shell and PowerShell equivalents.

| Order | Action in extracted root | Observable result |
|---|---|---|
| 1 | Verify published ZIP SHA-256, extract, copy `.env.example` to `.env` via `cp .env.example .env` or `Copy-Item .env.example .env` | Local ignored file has no usable passwords |
| 2 | Set `POSTGRES_PASSWORD`, `APP_DB_PASSWORD` and optional `SEED_PASSWORD` using distinct locally generated values. Use `APP_ORIGIN=http://localhost:8080` and `NODE_ENV=development`. | Document generation commands for both shells. Missing required values stop startup with field names only. |
| 3 | `docker compose up --build -d --wait` | Database healthy, one-shot migrations exit zero, API ready, web proxy serves `http://localhost:8080`. Follow [Compose startup ordering](https://docs.docker.com/compose/how-tos/startup-order/). |
| 4 | Register a new account or run `docker compose run --rm seed` and log in as `owner@example.test` with the supplied seed password | Create project, add task, filter, refresh and log out successfully |
| 5 | `docker compose --profile test run --rm tests` | Disposable test database, isolated API and browser fixtures run unit, integration and E2E suites without touching user data |
| 6 | `docker compose logs api` for diagnostics, `docker compose down` to stop | Named database volume survives. Explain port conflicts, invalid credentials, failed migrations and recovery. |

For host development bind PostgreSQL only to loopback via a documented development override. Configure the API to read local environment values and proxy Vite API requests under the same origin. Production must never inherit that override. Keep seed and test services behind explicit profiles or one-shot targets.

### 9.2 Deployment and maintenance playbook

**OPS02.** Deliver a tested single Linux VM path with DNS, TLS, Docker Compose, Nginx serving static web assets and proxying `/api/` to Express, and persistent private PostgreSQL. Document exact provisioning commands, DNS prerequisites, certificate issuance/renewal, image digests, configuration keys, expected responses and rollback commands. Acceptance requires a second operator to deploy from the guide alone.

1. Provision a supported host. Restrict inbound traffic to HTTPS, HTTP for redirect/certificate validation and administrative access from approved networks. Expose no API or database port directly.
2. Configure production origin, proxy trust, generated secrets and restricted files. Disable seeds, test profiles, debug output and public registration if operating a private instance via `ALLOW_REGISTRATION=false`. Default to enabled locally and require an explicit boolean in production. Hide registration links when disabled using a public read-only `GET /api/v1/config` response containing only `registrationEnabled`. Bootstrap the first account before disabling registration. Verify backup destination and storage headroom.
3. Pull verified images, snapshot the database, apply migrations once, start services and check readiness. Smoke test login, CRUD, negative permission checks and logout over TLS. Record deployed revision.
4. On failure stop writes, restore the previous image set and configuration if schema-compatible. Otherwise restore the pre-change backup into a fresh volume, validate row counts and smoke tests, then switch traffic. Preserve failed state for diagnosis. Document potential loss of post-snapshot writes.
5. Schedule daily encrypted off-host backups with 14-day retention. Rehearse restore before GA and quarterly. Reference targets are recovery within four hours and at most 24 hours of lost writes. Document certificate alerts, dependency patching, log rotation and disk monitoring.

## 10. Non-functional requirements and offline experience

| ID | Acceptance threshold and measurement |
|---|---|
| NFR01 Accessibility | Target [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/) for portal and TaskFlow. Semantic landmarks, skip links, labels, focus restoration, keyboard dialogs, live feedback, no color-only cues, reduced motion and 200% zoom. Zero serious/critical axe issues on key routes plus manual keyboard, contrast, reflow and NVDA walkthrough. Resolve all identified A/AA failures. |
| NFR02 Portal speed | Median of five cold mobile Lighthouse runs on landing, component and starter pages with pinned throttling: LCP ≤2.5 s, CLS ≤0.1, initial compressed JS ≤150 KiB per article excluding lazy search/wizard. Warm local search p95 ≤200 ms over 100 fixture queries. |
| NFR03 Generation | Default ZIP ≤20 MiB excluding dependencies and build output. Generate in ≤5 s p95 across 20 warm runs on a documented 4-core, 8 GiB baseline. Worker must keep cancel and navigation usable. |
| NFR04 Application | On the same baseline with 10,000 tasks, 20 concurrent sessions for five minutes, list and dashboard API p95 ≤400 ms, unexpected errors <1%. Record dataset, query mix and cold-start exclusion. |
| NFR05 Compatibility | Test latest two stable Chrome, Edge, Firefox and Safari versions at release, recording versions. Automate Chromium, Firefox and WebKit, supplement with real Safari and Edge checks. Cover 320, 768 and 1440 pixel widths. Core HTML instructions and direct downloads survive disabled JavaScript. |
| NFR06 Reliability | Portal monthly synthetic availability target ≥99.5%. Probe home, a recipe and archive every five minutes. Alert after three consecutive failures. Restore previous static release within 30 minutes in rehearsal. |
| NFR07 Privacy | No required telemetry, remote fonts, tracking IDs or stored search text. Use aggregate counters and opt-in research. Redact cookies, emails, body values and query strings from logs. Keep diagnostic logs ≤14 days. Review retention before production. |
| NFR08 Maintainability | Every release traceable to one reviewed commit, lock, SBOM, test run and checksum set. No broken internal links. All cross-feature references resolve in both online and offline builds. |

### 10.1 Offline contracts

**OFF01 · P0.** Publish a versioned docs ZIP with `index.html`, complete static articles, local styles and diagrams, all source files, locks, setup and recovery instructions, feature map, license notices and checksum inventory. Use explicit relative HTML filenames. Generate a small bundled keyword index and classic local script for search without fetch, modules, service workers or a server. Include a plain linked index and selectable text fallback. Do not bundle node_modules, Docker images or credentials.

**OFF02 · P0.** With networking disabled on both desktop targets, extract into a path containing spaces, open via `file://`, search for RBAC, follow links through deployment, read expected output and save a source file. Verify no automatic remote requests. Mark GitHub, updates, wizard and live previews as online-only where unavailable. Show snapshot version, age, SHA verification procedure and a link to download a replacement when online.

**OFF03 · P1.** Use a [service worker in a secure context](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API) and web app manifest. Offer explicit download by release with storage estimate, progress and removal. Precache shell, selected articles, assets and index. Verify all hashes before switching cache versions. Keep previous complete cache on interruption. Use network-first freshness metadata and cache-first immutable assets. Exclude private data and external URLs. Show offline age, quota/eviction recovery and update prompt. Test airplane-mode reopening, interrupted refresh and clear-cache recovery.

## 11. User stories and acceptance scenarios

Each story must have recorded evidence from the release candidate. Automated scenarios supplement observed usability trials.

| ID | Story | Given / when / then |
|---|---|---|
| US01 · FR01–03 | As Maya I want to find project authorization. | Given the default catalog, when I search “RBAC” and select Backend and Express 5, then project-roles is first and a reloaded URL preserves filters. |
| US02 · FR04–06 | As Luis I want to reuse a tested file. | Given denied clipboard permission, when I copy a file, then I can select the exact source and download identical bytes. Resetting the task preview restores its initial state. |
| US03 · W01–07 | As Priya I want a predictable starter. | Given one release and slug, when I generate twice in different browsers, then digests match. A corrupt pack or conflict produces a named error and no ZIP. |
| US04 · OPS01 | As Luis I want a fast first run. | Given a clean supported host, when I follow the downloaded README, then I can register, create a task and retrieve it after restart. |
| US05 · W08, TF02 | As Maya I want to understand every file. | Given only component pages and raw files, when I complete five checkpoints, then the manifest matches and the same acceptance suite passes. |
| US06 · TF03–04 | As an owner I want to control access. | Given owner A, member B and unrelated C, when B edits a task it succeeds, project deletion returns 403, C receives 404 and revoked B loses access on the next request. |
| US07 · TF05–07 | As a member I want accurate task counts. | Given yesterday, today and null due dates, when I complete yesterday’s open task, then overdue decreases by one, completed increases by one and linked lists agree. |
| US08 · OFF01–02 | As Luis I want local documentation. | Given the extracted bundle and no network, when I find migrations, then I can inspect source, expected output, common failures and recovery. |
| US09 · CG04–08 | As Sam I want to reject drift. | Given an edited excerpt reference, missing license or failing compatibility test, when CI runs, then publication is blocked and the report identifies the responsible ID and path. |
| US10 · OPS02 | As Priya I want a recoverable deployment. | Given a staged deployment with saved tasks, when I simulate failed readiness, then I can restore the prior release and verify the saved records within the recovery target. |
| US11 · FR09, NFR01 | As a keyboard user I want independent access. | Given a narrow viewport, when I search, review the plan, download and use TaskFlow by keyboard, then focus remains visible and errors and completion are announced. |
| US12 · FR11 | As a restricted-team developer I need independence. | Given no AI accounts or keys and restricted egress, when I complete discovery through deployment, then no workflow requests an AI endpoint or requires generated instructions. |

## 12. Testing, CI/CD and release controls

### 12.1 Required suites

| Gate | Coverage | Failure policy |
|---|---|---|
| QA01 Static | npm clean install from both locks, ESLint, Prettier check, strict typecheck, schema and dependency graph, ownership, snippets, internal links, license and secret checks | Fail with file, field and correction |
| QA02 Unit | Vitest for resolver, ZIP normalization, forms, session rules, authorization, dates and filters. ≥80% statements and branches per production workspace with executable logic, ≥90% branches for planner and access policy. Exclude generated code and fixtures only. | Fail below threshold or on skipped critical tests |
| QA03 Integration | Supertest against isolated PostgreSQL. Test all operations, response schemas, role matrix, duplicates, CSRF, expiry, validation, malformed inputs, empty/upgrade migrations, rollback on failure and seed idempotency | Fail on unexpected response, leaked state or schema drift |
| QA04 Browser | Playwright registration through logout, two-user collaboration, negative access, CRUD, search, filters, theme, preview, navigation, wizard, clipboard denial and axe checks | Retain sanitized traces and screenshots. A retry cannot hide a failing release gate. |
| QA05 Artifacts | Build portal, both ZIPs and named variant twice. Compare hashes. Test fresh extraction, exported CI workflow, source map, every component fixture and offline links. Reject corruption, cycles, path escapes and version conflicts via negative fixtures. | Quarantine failed artifacts and retain previous release |
| QA06 Delivery | Build web/API containers, generate SPDX SBOM, scan dependencies and images with Trivy, run CodeQL and secret scanning, smoke test staged release and verify backup restore | No unresolved high/critical vulnerabilities, credentials, unknown licenses or failing smoke checks |

### 12.2 Workflow triggers and ownership

- **CI01.** The platform root must expose `npm run validate`, `npm test`, `npm run build`, `npm run test:e2e` and `npm run verify:release` after `npm ci`. Document browser setup and Compose prerequisites. Validation includes both catalog and starter checks. CI must explicitly install the independent starter lock.
- **CI02.** Every PR runs QA01–04, artifact smoke checks, both container builds and scans in disposable runners. Use local-only credentials and no production data. A maintainer must review workflow edits. Run complete artifact and browser matrices on main, weekly and for release candidates.
- **CI03.** The exported starter workflow runs independently on PR and main push. Install locked dependencies, start PostgreSQL, migrate the test database, run unit/integration and browser suites, build production assets and both images and scan. Publish images only on approved version tags with registry permission. Verify this workflow in a clean standalone GitHub repository before GA.
- **CI04.** On protected release tag, build once from reviewed inputs, verify QA01–06 and US01–12, stage immutable assets, record signed provenance and publish checksums. Product and engineering sign off before changing the current pointer. Smoke test the public paths and purge mutable CDN entries. On failure revert pointer and publish incident status.
- **CI05.** Retain release evidence with the release, sanitized failure logs for 14 days. Maintainers triage urgent security reports within one business day. Record affected versions, containment, fix verification and advisory links. Disable affected plans pending review.

## 13. Delivery plan and prioritized backlog

Estimates are proposed person-days including review and testing. They assume two full-time engineers, a half-time technical writer and half-time QA/platform support, with product and security review available at gates. Allow 12 productive person-days per week across the team after coordination. Re-estimate after the first runnable component. Dependencies are prerequisites for completion.

| Backlog | Priority and outcome | Depends on | Owner | Days |
|---|---|---|---|---:|
| B01 | P0 confirm pilot tasks, licenses, roles, threat model and acceptance matrix | — | Product/security | 3 |
| B02 | P0 workspace, locks, clean machine baseline and CI skeleton | B01 | Platform | 4 |
| B03 | P0 schema, ownership map and one verified end-to-end recipe | B02 | Docs/platform | 5 |
| B04 | P0 shell, navigation, theme, routes and component rendering | B03 | Frontend | 6 |
| B05 | P0 C01–05, C24 database, seed and fixture controls | B02 | Backend | 6 |
| B06 | P0 C06–11, C23 identity and permissions | B05 | Backend | 8 |
| B07 | P0 C12–15 project, membership, tasks, filters and dashboard | B06 | Backend | 7 |
| B08 | P0 C16–22 responsive client and interactions | B06, B07 | Frontend | 10 |
| B09 | P0 C25–28 exported CI, containers and deployment rehearsal | B08 | Platform/QA | 7 |
| B10 | P0 complete catalog, feature links and manual checkpoints | B03, B04, B09 | Docs/engineering | 12 |
| B11 | P0 search, filters, preview sandbox, copy and downloads | B04 | Frontend | 6 |
| B12 | P0 planner, wizard, reproducibility and canonical export | B03, B09 | Platform | 8 |
| B13 | P0 offline ZIP, file browsing and disconnected tests | B10, B11 | Docs/QA | 4 |
| B14 | P0 accessibility, performance, scans, provenance and rollback | B09–B13 | QA/security | 7 |
| B15 | P0 independent pilots, corrections, sign-off and publication | B14 | Product/team | 7 |
| B16 | P1 PWA, collections and guided paths | GA and pilot review | Product/frontend | Re-estimate |
| B17 | P2 additional starter profiles and community governance | Expansion gate | Platform/docs | Re-estimate |

**Planning total.** 100 person-days plus 20 days contingency. Target 10–12 calendar weeks allowing for dependencies and pilot scheduling. Begin writing each recipe alongside its implementation. Use fixtures to parallelize frontend work against agreed API contracts.

| Milestone | Target | Exit condition |
|---|---|---|
| M0 Foundation | Weeks 1–2 | B01–03 approved, toolchain pinned, one recipe passes from source to rendered page |
| M1 Working application | Weeks 3–6 | B04–08 complete, real PostgreSQL and two-user flow pass, discovery usable with initial catalog |
| M2 Reproducible candidate | Weeks 7–9 | B09–13 complete, verified library, manual route, ZIP, staged deployment and offline drill demonstrated |
| M3 Public release | Weeks 10–12 | B14–15 complete, signed acceptance record, support owners and rollback drill confirmed |

### 13.1 Release scorecard

**GA requires every row below.** Product owns pilot evidence, engineering owns artifact integrity and QA owns independent confirmation. Recruit ten external developers spanning beginner and experienced users. Run discovery before training. Allocate a separate five-person manual cohort without exposure to the full archive. Standardize machines and network, allow package registries and documented infrastructure tooling, prohibit AI assistance, outside tutorials and facilitator troubleshooting. Record failures as outcomes and rerun failed gates with fresh participants after fixes.

| ID | Metric and denominator | Gate |
|---|---|---|
| KPI01 | Participants finding a requested component using search and another by navigation | ≥9/10 complete both within two minutes each |
| KPI02 | Participants generating and running TaskFlow from clean prerequisites through first saved task | ≥9/10 within 20 minutes, including downloads. Automated clean runs pass on both desktop targets. |
| KPI03 | Manual cohort reaching identical source and passing full suite from StackAtlas materials alone | ≥4/5 within four hours and zero missing required files or undocumented steps |
| KPI04 | Catalog coverage and correctness | ≥25 distinct verified units, 100% of C01–28 capabilities and TaskFlow features mapped, no unverified required dependency |
| KPI05 | Release integrity | All QA gates, user stories, NFR checks and standalone GitHub Actions pass on the candidate. Zero open release-blocking defects. |
| KPI06 | Independence and operations | Both disconnected reader tests pass, zero AI calls, successful staged HTTPS deployment, restore and portal rollback evidence |

A blocker includes any privilege bypass, data loss, inaccessible essential flow, mismatched download, broken mandatory setup or verification step, or failed mandatory threshold. Assign every lesser defect a severity, owner and planned resolution. Record results, evidence links and signatories in the release notes.

## 14. Risks, assumptions and sustainability

### 14.1 Assumptions and risk register

Assume a public GitHub repository, English-first contributors, access to supported test devices and a disposable deployment host. Developers bring their own hardware, domain and production hosting. A fresh download, GitHub contribution or provisioning operation may require connectivity. The generated application's single-host deployment is a teaching baseline without high availability guarantees.

| Risk | Trigger | Response and accountable role |
|---|---|---|
| Code and documentation diverge | Broken region, changed lock or pilot dead end | Block release, regenerate extracts and replay manual path · Docs lead |
| Dependency churn | Failed scheduled verification or unsupported major | Freeze affected profile and test update in isolation · Platform lead |
| Unsafe contribution | Untrusted executable content or unclear rights | Quarantine submission and request provenance or replacement · Maintainer |
| Combinatorial growth | Proposed combination lacks CI capacity | Publish only tested profiles with named maintainers · Architect |
| Offline staleness | Withdrawn artifact remains on a device | Date all bundles, display renewal guidance and publish advisories · Security lead |
| User setup friction | First-run or manual success below gate | Observe failed step, simplify recipe and rerun cohort · Product |
| Cost or ownership pressure | Spend exceeds cap or critical area has one reviewer | Reduce redundant artifacts, recruit backup reviewer and pause expansion · Product/operations |
| Hosting outage | Origin or CDN unavailable | Restore static mirror and preserve downloadable release artifacts · Operations |

### 14.2 Operating model and expansion gates

**SUS01.** Set a proposed initial operating ceiling of US$50/month for portal hosting, storage, CI overages and monitoring, excluding labor, pilot machines and user deployments. Confirm provider limits and modeled transfer cost before GA. Monitor artifact bytes × downloads, cache hit rate, CI minutes and retained storage weekly. Alert at 80% of budget. Preserve free core access and an independently hostable static export.

**SUS02.** For the first 30 days review weekly aggregate completed archive transfers, optional anonymous first-run survey results, broken-page reports, verified content share, time to first PR review and incidents. A transfer is not proof of a successful install. Target ≥90% successful first runs among at least 20 voluntary responses, ≥95% current catalog evidence, 100% current required components and median initial review within five business days. Report sample size and selection bias. If evidence is insufficient, extend observation before expanding.

**SUS03.** Expand after the GA gates, a stable 30-day review meeting SUS02 and NFR06, no unresolved blockers, budget compliance and two named reviewers per new profile. Use issue demand and observed failures to prioritize work.

1. **P1 reader and reuse.** Deliver FR12–14. Generalize the existing PostgreSQL/Express/React/Node foundation into a standalone PERN starter. Add MERN and Next.js profiles one at a time, each with a tested reference application.
2. **P2 ecosystem.** Introduce Python, Java and .NET starters, additional databases, cloud-provider recipes and curated engineering playbooks. Require a maintainer, test matrix, upgrade path and security policy per stack.
3. **P2 combinations.** Add e-commerce, SaaS, admin dashboard, messaging and microservices templates. Extend the planner with capability providers, mutually exclusive choices and tested overlays. Reject untested combinations. Introduce community libraries through the same contribution and licensing gates.
4. **Long-term funding.** Evaluate sponsorship, optional team support and self-hosting services. Keep verified public documentation, local search, source, generation and offline downloads independent of paid plans and AI providers.
