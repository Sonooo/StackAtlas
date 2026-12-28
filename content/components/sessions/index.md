---
schemaVersion: 1
id: sessions
title: "Session lifecycle"
summary: "Rotate opaque credentials and expire inactive sessions."
type: component
category: backend
technologies: ["node","express"]
tags: [auth, taskflow]
aliases: [C10]
useCases: ["Log in twice then use GET /api/v1/auth/me to verify the new cookie."]
prerequisites: [Node.js 24.12.0, npm 11.6.2, Docker Compose v2, TaskFlow workspace]
version: 0.1.0
supports: {"node":"24.12.0","express":"5.3.0"}
testedProfile: taskflow-m1
requires: [{"id":"migrations","range":"0.1.0"},{"id":"api-core","range":"0.1.0"}]
optional: []
conflicts: []
related: []
alternatives: []
usedBy: [taskflow]
files: ["api/src/sessions/index.ts"]
excerpts: []
assets: []
steps: [Installation, Configuration, Integration, Usage, Verification, Security, Troubleshooting, Compatibility]
tests: [auth]
expected: ["Old cookies fail after rotation or logout."]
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

Load migrations, api-core first. Keep the directory structure shown under Source files. Complete the auth checkpoint in the build guide before running the suite.

## Usage

Log in twice then use GET /api/v1/auth/me to verify the new cookie.

## Verification

~~~sh
npm run test:auth
~~~

Old cookies fail after rotation or logout.

## Security

Keep the cookie HTTP-only and store only digests in PostgreSQL.

## Troubleshooting

When sessions disappear check the origin and whether the cookie requires HTTPS.

## Compatibility

Use the TaskFlow 0.1.0 development profile. No alternate stack has completed the compatibility checks yet.
