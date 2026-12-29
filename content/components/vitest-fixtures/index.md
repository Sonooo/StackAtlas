---
schemaVersion: 1
id: vitest-fixtures
title: "Isolated database fixtures"
summary: "Provision a fresh PostgreSQL instance for each integration suite."
type: component
category: devops
technologies: ["node","postgresql"]
tags: [database, taskflow]
aliases: [C24]
useCases: ["Start Docker and run the verification command from the starter root. The harness generates credentials and an ephemeral loopback port."]
prerequisites: [Node.js 24.12.0, npm 11.6.2, Docker Compose v2, TaskFlow workspace]
version: 0.1.0
supports: {"node":"24.12.0","postgresql":"17.12"}
testedProfile: taskflow-m2
requires: [{"id":"db-pool","range":"0.1.0"},{"id":"migrations","range":"0.1.0"}]
optional: []
conflicts: []
related: []
alternatives: []
usedBy: [taskflow]
files: ["tests/database.ts","tests/integration/fixture.ts","tests/integration/database.test.ts"]
excerpts: []
assets: []
steps: [Installation, Configuration, Integration, Usage, Verification, Security, Troubleshooting, Compatibility]
tests: [database]
expected: ["Tests exercise upgrades, constraints, denied privileges and cleanup in an isolated Compose project."]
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

Load db-pool, migrations first. Keep the directory structure shown under Source files. Complete the database checkpoint in the build guide before running the suite.

## Usage

Start Docker and run the verification command from the starter root. The harness generates credentials and an ephemeral loopback port.

## Verification

~~~sh
npm run test:db
~~~

Tests exercise upgrades, constraints, denied privileges and cleanup in an isolated Compose project.

## Security

Never point fixture commands at a durable database. The wrapper assigns a unique project name.

## Troubleshooting

If the container fails to become healthy check docker version and access to the pinned image.

## Compatibility

Use the TaskFlow 0.1.0 development profile. No alternate stack has completed the compatibility checks yet.
