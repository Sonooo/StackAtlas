---
schemaVersion: 1
id: migrations
title: "Schema migrations"
summary: "Create the identity and project schemas in order without losing existing accounts."
type: component
category: database
technologies: ["postgresql","typescript"]
tags: [database, taskflow]
aliases: [C04]
useCases: ["With the database healthy, run npm run db:migrate twice from the starter root."]
prerequisites: [Node.js 24.12.0, npm 11.6.2, Docker Compose v2, TaskFlow workspace]
version: 0.1.0
supports: {"postgresql":"17.12","typescript":"5.9.3"}
testedProfile: taskflow-m2
requires: [{"id":"compose","range":"0.1.0"}]
optional: []
conflicts: []
related: []
alternatives: []
usedBy: [taskflow]
files: ["db/migrate.ts","db/migrations/1700000000001_identity.sql","db/migrations/1700000000002_projects.sql"]
excerpts: []
assets: []
steps: [Installation, Configuration, Integration, Usage, Verification, Security, Troubleshooting, Compatibility]
tests: [database]
expected: ["The second run applies no migrations. A user survives the upgrade."]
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

With the database healthy, run npm run db:migrate twice from the starter root.

## Verification

~~~sh
npm run test:db
~~~

The second run applies no migrations. A user survives the upgrade.

## Security

Reserve administrator access for setup. Back up data before applying new SQL.

## Troubleshooting

Check POSTGRES_PASSWORD and the server port for connection errors. Add a new migration for corrections.

## Compatibility

Use the TaskFlow 0.1.0 development profile. No alternate stack has completed the compatibility checks yet.
