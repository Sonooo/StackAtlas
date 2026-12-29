---
schemaVersion: 1
id: dashboard-data
title: "Dashboard aggregation"
summary: "Calculate open, completed and overdue counts for accessible projects."
type: component
category: backend
technologies: ["express","postgresql"]
tags: [api, taskflow]
aliases: [C15]
useCases: ["Request GET /api/v1/dashboard and compare counts to the filtered project lists."]
prerequisites: [Node.js 24.12.0, npm 11.6.2, Docker Compose v2, TaskFlow workspace]
version: 0.1.0
supports: {"express":"5.3.0","postgresql":"17.12"}
testedProfile: taskflow-m2
requires: [{"id":"registration","range":"0.1.0"},{"id":"project-crud","range":"0.1.0"},{"id":"task-crud","range":"0.1.0"}]
optional: []
conflicts: []
related: []
alternatives: []
usedBy: [taskflow]
files: ["api/src/dashboard/index.ts","api/src/server.ts","tests/integration/api.test.ts"]
excerpts: []
assets: []
steps: [Installation, Configuration, Integration, Usage, Verification, Security, Troubleshooting, Compatibility]
tests: [api]
expected: ["Only open tasks earlier than the current UTC date count as overdue."]
owner: platform
license: MIT
provenance: Original StackAtlas contributors, starters/taskflow
revision: null
status: experimental
verifiedAt: null
evidence: null
replacedBy: null
---

## Installation

Start in starters/taskflow or the workspace from C01. Restore all files at the paths below and install from the workspace root.

~~~sh
npm ci
~~~

## Configuration

Run npm run setup once in a fresh checkout. Preserve existing .env values. Use the loopback development profile. Automated suites use their own disposable database.

## Integration

Aggregate each visible project in the scoped query. An empty project must return zero counts. Revoked members lose access on the next request.

Load registration, project-crud, task-crud first. Keep the directory structure shown under Source files. Complete the api checkpoint in the build guide before running the suite.

## Usage

Request GET /api/v1/dashboard and compare counts to the filtered project lists.

## Verification

~~~sh
npm run test:api
~~~

Only open tasks earlier than the current UTC date count as overdue.

## Security

Check access in the same query that computes counts.

## Troubleshooting

If totals differ, check membership and UTC calendar dates.

## Compatibility

Use the TaskFlow 0.1.0 development profile. No alternate stack has completed the compatibility checks yet.
