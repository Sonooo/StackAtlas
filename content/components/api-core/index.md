---
schemaVersion: 1
id: api-core
title: "Express application"
summary: "Register API routes and separate liveness from database readiness."
type: component
category: backend
technologies: ["node","express"]
tags: [auth, taskflow]
aliases: [C06]
useCases: ["Request GET /api/v1/health/ready on the running host."]
prerequisites: [Node.js 24.12.0, npm 11.6.2, Docker Compose v2, TaskFlow workspace]
version: 0.1.0
supports: {"node":"24.12.0","express":"5.3.0"}
testedProfile: taskflow-m1
requires: [{"id":"db-pool","range":"0.1.0"},{"id":"validation","range":"0.1.0"},{"id":"api-errors","range":"0.1.0"},{"id":"request-security","range":"0.1.0"}]
optional: []
conflicts: []
related: []
alternatives: []
usedBy: [taskflow]
files: ["api/src/app.ts"]
excerpts: []
assets: []
steps: [Installation, Configuration, Integration, Usage, Verification, Security, Troubleshooting, Compatibility]
tests: [auth]
expected: ["Readiness returns 503 before migration and 200 afterwards."]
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

Load db-pool, validation, api-errors, request-security first. Keep the directory structure shown under Source files. Complete the auth checkpoint in the build guide before running the suite.

## Usage

Request GET /api/v1/health/ready on the running host.

## Verification

~~~sh
npm run test:auth
~~~

Readiness returns 503 before migration and 200 afterwards.

## Security

Expose minimal status only.

## Troubleshooting

If readiness fails apply pending migrations and confirm database access.

## Compatibility

Use the TaskFlow 0.1.0 development profile. No alternate stack has completed the compatibility checks yet.
