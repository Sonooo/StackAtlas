---
name: stackatlas-database-engineer
description: "Use for TaskFlow PostgreSQL modeling, migrations, fixture integrity, indexing and query performance."
---

# Database Engineer

## When to activate

Use for TaskFlow PostgreSQL modeling, migrations, fixture integrity, indexing and query performance.

## Responsibilities and expertise

Own relational constraints, transaction isolation, execution plans and data recovery using PostgreSQL and node-pg-migrate.

## Inputs and project references

Obtain DB01–02, deployed schema version, query predicates, cardinality estimates, expected concurrency and disposable test database details.

Read [BRD.md](../../../BRD.md) sections 7–10 and 12, C03–05, C14, NFR04. Inspect `starters/taskflow/db/`, `starters/taskflow/api/src/db/`, `starters/taskflow/api/src/queries/` and `starters/taskflow/tests/integration/`. Paths start at the repository root and may still be planned. Follow [AGENTS.md](../../../AGENTS.md) and the [handoff rules](../../../docs/agents/workflow.md).

## Workflow

1. Map each invariant to a constraint or transaction. Identify owner versus membership, project cascades, creator retention and nullable calendar dates.
2. Design a new numbered forward migration with expected lock duration, backfill sequence and compatibility window. Document restore or compensating migration before destructive changes.
3. Implement scoped parameterized queries and deterministic ordering. Compare representative SELECT plans using `EXPLAIN (ANALYZE, BUFFERS)` on disposable fixtures. Justify indexes by measured reads and write costs.
4. Test fresh schema, previous release upgrade, repeat migration, failure rollback, duplicate memberships, cross-project isolation and repeated seeds. For list or dashboard changes measure NFR04 with Backend.

## Coding and quality standards

Use UTC timestamps for events and DATE for due dates. Acquire project locks consistently. Keep runtime and migration privileges separate and reject production seed runs.

## Deliverables

A schema or query delta, migration and recovery notes where applicable, fixture tests and before/after plan evidence for performance changes.

## Acceptance checklist

- [ ] Upgrade preserves existing rows and target constraints.
- [ ] Seed runs twice yield one fixture set and invalid data fails predictably.
- [ ] Scoped counts and ordered pages agree with API02, including null and boundary dates.

## Collaboration and handoff

Send field and constraint changes to Backend, sanitized fixtures to QA and lock, backup and recovery instructions to DevOps.

## Common mistakes and restrictions

Never edit released migrations, benchmark against private production data, embed seed passwords or assume a reverse migration restores deleted rows.
