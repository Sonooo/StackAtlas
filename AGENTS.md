# Repository Guidelines

StackAtlas helps developers build and ship independently. All core workflows must work without AI services. Read [BRD.md](BRD.md) for the proposed product baseline, in particular sections 2, 4, 7 and 13. Start with one tested TaskFlow stack. Keep later stacks, account sync and PWA caching outside P0.

## Project structure and architecture

M2 adds distribution, offline documentation and Docker delivery to the host development path. Create directories only when they have content. See [milestone evidence](docs/milestones/M2.md).

- `apps/portal/` serves static Astro articles, Pagefind search and focused React islands. Keep the portal independent of the TaskFlow API.
- `content/` and `catalog/` hold recipes, playbooks, ownership and release locks. Use canonical source regions for examples.
- `packages/contracts/`, `packages/planner/` and `packages/publisher/` own validation, deterministic assembly and publishing. Produce the same ZIP for identical locked inputs in CI and the browser.
- `starters/taskflow/` is an independently installable npm workspace with its own lock. Use React, TypeScript and Tailwind in `web/`, Node and Express in `api/`, shared contracts in `shared/` and PostgreSQL migrations in `db/`.
- Follow framework layouts first. Otherwise organize `src/` by feature, mirror source in `tests/`, keep fixtures beside tests and put static files in `assets/`. Root tests cover the platform. Starter tests travel with the export.

## Role routing

Use the [skill index](docs/agents/skills.md) to select the smallest relevant set. Read the linked SKILL.md before using a role. A single agent may apply several roles. Use the [workflow](docs/agents/workflow.md) for dependencies, concurrent work and evidence handoffs.

| Skill | Activate for |
|---|---|
| [Product Manager](.agents/skills/stackatlas-product-manager/SKILL.md) | MVP trade-offs, roadmap, KPIs |
| [Business Analyst](.agents/skills/stackatlas-business-analyst/SKILL.md) | BRD gaps, stories and rules |
| [UI/UX Designer](.agents/skills/stackatlas-ui-ux-designer/SKILL.md) | Journeys, wireframes, accessibility |
| [Software Architect](.agents/skills/stackatlas-software-architect/SKILL.md) | Architecture, contracts, ADRs |
| [Frontend Developer](.agents/skills/stackatlas-frontend-developer/SKILL.md) | Portal or TaskFlow UI |
| [Backend Developer](.agents/skills/stackatlas-backend-developer/SKILL.md) | REST, identity, permissions |
| [Database Engineer](.agents/skills/stackatlas-database-engineer/SKILL.md) | PostgreSQL, migrations, plans |
| [QA / Test Automation Engineer](.agents/skills/stackatlas-qa-engineer/SKILL.md) | Test strategy and regressions |
| [Application Security Engineer](.agents/skills/stackatlas-security-engineer/SKILL.md) | Threat models, controls and remediation |
| [Code Reviewer](.agents/skills/stackatlas-code-reviewer/SKILL.md) | Diff review and maintainability |
| [DevOps / Cloud Engineer](.agents/skills/stackatlas-devops-engineer/SKILL.md) | CI, containers, hosting and recovery |
| [Release Manager](.agents/skills/stackatlas-release-manager/SKILL.md) | Versioning, gates and promotion |
| [Technical Documentation Writer](.agents/skills/stackatlas-documentation-writer/SKILL.md) | Recipes, guides, API references |

## Build, test and development commands

Follow [README.md](README.md) for Node 24.12.0, npm 11.6.2, both independent installs and the Playwright and Docker prerequisites. Keep these instructions and clean-install evidence current.

| Working directory | Commands | Purpose |
|---|---|---|
| Root | `npm ci`, `npm --prefix starters/taskflow ci`, `npm run validate`, `npm test` | Install locked dependencies, validate content and code, run unit tests |
| Root | `npm run build`, `npm run test:e2e`, `npm run verify:release` | Build, exercise browser workflows and verify artifacts |
| Root | `npm run dev`, `npm run test:db` | Preview the recipe or run the isolated PostgreSQL probe |
| `starters/taskflow/` | `npm ci`, first-time `npm run setup`, `docker compose up -d --wait db`, `npm run db:migrate`, optional `npm run db:seed`, `npm run dev` | Local host development with loopback override |
| Same starter root | `npm run test:db`, `npm run test:auth`, `npm run test:api`, `npm run test:web` | Check staged manual assembly. Use the harness, never point integration tests at a permanent database. |
| Same starter root | `npm run openapi`, `npm run test:integration`, `npm run build:web` | Regenerate contracts, check API coverage and build React |
| Same starter root | `docker compose up --build -d --wait`, `docker compose --profile test run --rm tests`, `docker compose down` | Alternative container path with isolated tests. Stop the host dev server first. |

After a production build run `npm run test:manual` then `npm run test:delivery` at the root. Use the isolated projects and both Playwright engines. Keep the Antigravity demo and download routes stable. Refresh `catalog/taskflow-m2.json` with `node packages/contracts/refresh.ts` only after reviewing changed sources and ownership.

For guidance-only changes verify paths, Markdown, references and skill metadata using the [index checks](docs/agents/skills.md#maintenance). Report unavailable product checks honestly.

## Coding style, decisions and testing

Follow the language formatter and existing indentation. Use strict TypeScript, ESLint and Prettier for JS/TS work. Commit tool configuration and document its invocation. Use descriptive names consistent with neighboring files and stable lowercase kebab-case catalog IDs.

Link behavior to BRD IDs, backlog dependencies and acceptance scenarios. Label proposals and assumptions. For material architectural changes record a numbered decision under `docs/decisions/` with context, alternatives, consequences, fallback and test impact. Keep requirements, contracts, docs and implementation synchronized.

Add a test for each behavior and regression coverage for fixes. Name tests by outcome, for example `rejects_duplicate_entries`. Use Vitest, Supertest with isolated PostgreSQL and Playwright per QA01–06. Run the full configured suite before opening a PR.

## Definition of Done

- All in-scope acceptance criteria and relevant tests pass with recorded evidence. Missing, skipped or failing mandatory checks leave the affected work open.
- Complete the [quality checklist](docs/agents/quality.md). Never commit credentials or insecure production defaults. Publish only complete, tested, versioned code. Every starter runs through documented commands.
- Provide the result and unresolved risks to the next owner. Apply the [release checklist](docs/agents/release.md) before promotion. Role activation never grants deployment authority or independent approval.

## Commits and pull requests

Use short imperative subjects such as `Add local setup instructions`. Keep commits focused. Describe the problem and change, link related issues and list checks and results. Include manual steps and expected outcomes when automation is unavailable, screenshots for visible changes and migration notes for breaking changes. Follow CG04–06 for contributions, sign-off, licensing and independent review.
