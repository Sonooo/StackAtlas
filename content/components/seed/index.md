---
schemaVersion: 1
id: seed
title: "Development seed data"
summary: "Create a shared project with two users and three tasks for local testing."
type: component
category: database
technologies: ["node","postgresql"]
tags: [database, taskflow]
aliases: [C05]
useCases: ["Run npm run db:seed after migration. Use owner@example.test or member@example.test with your local SEED_PASSWORD."]
prerequisites: [Node.js 24.12.0, npm 11.6.2, Docker Compose v2, TaskFlow workspace]
version: 0.1.0
supports: {"node":"24.12.0","postgresql":"17.12"}
testedProfile: taskflow-m1
requires: [{"id":"db-pool","range":"0.1.0"},{"id":"migrations","range":"0.1.0"}]
optional: []
conflicts: []
related: []
alternatives: []
usedBy: [taskflow]
files: ["db/seed/index.ts"]
excerpts: []
assets: []
steps: [Installation, Configuration, Integration, Usage, Verification, Security, Troubleshooting, Compatibility]
tests: [database]
expected: ["Repeated runs retain one fixture set. Production is refused."]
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

Run npm run db:seed after migration. Use owner@example.test or member@example.test with your local SEED_PASSWORD.

## Verification

~~~sh
npm run test:db
~~~

Repeated runs retain one fixture set. Production is refused.

## Security

Supply a private password in .env and use only a development or test database.

## Troubleshooting

If the seed email is already registered use a fresh development database.

## Compatibility

Use the TaskFlow 0.1.0 development profile. No alternate stack has completed the compatibility checks yet.
