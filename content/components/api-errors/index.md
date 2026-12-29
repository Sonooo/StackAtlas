---
schemaVersion: 1
id: api-errors
title: "Consistent REST errors"
summary: "Return stable error codes and correlation IDs for failed requests."
type: component
category: backend
technologies: ["express"]
tags: [auth, taskflow]
aliases: [C08]
useCases: ["Inspect the error envelope returned with HTTP 422 for invalid registration data."]
prerequisites: [Node.js 24.12.0, npm 11.6.2, Docker Compose v2, TaskFlow workspace]
version: 0.1.0
supports: {"express":"5.3.0"}
testedProfile: taskflow-m2
requires: [{"id":"workspace","range":"0.1.0"}]
optional: []
conflicts: []
related: []
alternatives: []
usedBy: [taskflow]
files: ["api/src/errors/index.ts"]
excerpts: []
assets: []
steps: [Installation, Configuration, Integration, Usage, Verification, Security, Troubleshooting, Compatibility]
tests: [auth]
expected: ["The response includes fields and a request ID without a stack trace."]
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

Inspect the error envelope returned with HTTP 422 for invalid registration data.

## Verification

~~~sh
npm run test:auth
~~~

The response includes fields and a request ID without a stack trace.

## Security

Do not send SQL or credentials in an error.

## Troubleshooting

Look up the request ID rather than asking a user for their password.

## Compatibility

Use the TaskFlow 0.1.0 development profile. No alternate stack has completed the compatibility checks yet.
