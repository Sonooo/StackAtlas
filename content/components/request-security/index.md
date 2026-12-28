---
schemaVersion: 1
id: request-security
title: "Request protection"
summary: "Check request origins, media types, sizes and rate limits."
type: component
category: backend
technologies: ["express"]
tags: [auth, taskflow]
aliases: [C23]
useCases: ["Use the same-origin client to submit JSON with X-TaskFlow-Request set to 1."]
prerequisites: [Node.js 24.12.0, npm 11.6.2, Docker Compose v2, TaskFlow workspace]
version: 0.1.0
supports: {"express":"5.3.0"}
testedProfile: taskflow-m1
requires: [{"id":"workspace","range":"0.1.0"}]
optional: []
conflicts: []
related: []
alternatives: []
usedBy: [taskflow]
files: ["api/src/security/index.ts","tests/integration/auth.test.ts"]
excerpts: []
assets: []
steps: [Installation, Configuration, Integration, Usage, Verification, Security, Troubleshooting, Compatibility]
tests: [auth]
expected: ["Unsafe requests from other origins return 403. Repeated invalid sign-ins return 429."]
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

Load workspace first. Keep the directory structure shown under Source files. Complete the auth checkpoint in the build guide before running the suite.

## Usage

Use the same-origin client to submit JSON with X-TaskFlow-Request set to 1.

## Verification

~~~sh
npm run test:auth
~~~

Unsafe requests from other origins return 403. Repeated invalid sign-ins return 429.

## Security

Never trust arbitrary forwarding headers.

## Troubleshooting

If a write is refused match APP_ORIGIN to the exact protocol, host and port.

## Compatibility

Use the TaskFlow 0.1.0 development profile. No alternate stack has completed the compatibility checks yet.
