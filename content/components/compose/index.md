---
schemaVersion: 1
id: compose
title: "Local PostgreSQL with Compose"
summary: "Run a health-checked database with persistent local storage."
type: component
category: devops
technologies: ["postgresql"]
tags: [database, taskflow]
aliases: [C02]
useCases: ["Start with docker compose up -d --wait db. After migrations, restart with docker compose restart db and confirm the project still exists."]
prerequisites: [Node.js 24.12.0, npm 11.6.2, Docker Compose v2, TaskFlow workspace]
version: 0.1.0
supports: {"postgresql":"17.12"}
testedProfile: taskflow-m1
requires: [{"id":"workspace","range":"0.1.0"}]
optional: []
conflicts: []
related: []
alternatives: []
usedBy: [taskflow]
files: ["compose.yaml","compose.override.yaml","db/bootstrap.sql",".dockerignore","ops/images/Dockerfile","ops/images/web.conf","tests/container.ts"]
excerpts: []
assets: []
steps: [Installation, Configuration, Integration, Usage, Verification, Security, Troubleshooting, Compatibility]
tests: [database]
expected: ["PostgreSQL accepts connections when healthy and retains committed rows."]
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

Load workspace first. Keep the directory structure shown under Source files. Complete the database checkpoint in the build guide before running the suite.

## Usage

Start with docker compose up -d --wait db. After migrations, restart with docker compose restart db and confirm the project still exists.

## Verification

~~~sh
npm run test:db
~~~

PostgreSQL accepts connections when healthy and retains committed rows.

## Security

Keep the override on loopback. Generate independent passwords for the administrator and runtime role.

## Troubleshooting

For a port conflict change DB_PORT in the local .env and recreate the service without deleting its volume.

## Compatibility

Use the TaskFlow 0.1.0 development profile. No alternate stack has completed the compatibility checks yet.
