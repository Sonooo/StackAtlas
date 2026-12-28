---
schemaVersion: 1
id: db-pool
title: "Connection pool and transactions"
summary: "Use bound parameters and release clients after a commit or rollback."
type: component
category: database
technologies: ["node","postgresql"]
tags: [database, taskflow]
aliases: [C03]
useCases: ["Pass a callback to transaction and issue all queries through its client. Throw to abort the complete operation."]
prerequisites: [Node.js 24.12.0, npm 11.6.2, Docker Compose v2, TaskFlow workspace]
version: 0.1.0
supports: {"node":"24.12.0","postgresql":"17.12"}
testedProfile: taskflow-m1
requires: [{"id":"compose","range":"0.1.0"}]
optional: []
conflicts: []
related: []
alternatives: []
usedBy: [taskflow]
files: ["api/src/db/pool.ts"]
excerpts: []
assets: []
steps: [Installation, Configuration, Integration, Usage, Verification, Security, Troubleshooting, Compatibility]
tests: [database]
expected: ["A rejected task status rolls back the project rename and returns the client to the pool."]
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

Load compose first. Keep the directory structure shown under Source files. Complete the database checkpoint in the build guide before running the suite.

## Usage

Pass a callback to transaction and issue all queries through its client. Throw to abort the complete operation.

## Verification

~~~sh
npm run test:db
~~~

A rejected task status rolls back the project rename and returns the client to the pool.

## Security

Use the default restricted runtime connection for normal operations.

## Troubleshooting

If login fails check APP_DB_PASSWORD against the value used when the volume was created.

## Compatibility

Use the TaskFlow 0.1.0 development profile. No alternate stack has completed the compatibility checks yet.
