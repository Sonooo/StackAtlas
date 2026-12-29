---
schemaVersion: 1
id: registration
title: "Account registration"
summary: "Hash account passwords using Argon2id before storing identities."
type: component
category: backend
technologies: ["node","express"]
tags: [auth, taskflow]
aliases: [C09]
useCases: ["Submit an email, display name and password to POST /api/v1/auth/register through the signup form."]
prerequisites: [Node.js 24.12.0, npm 11.6.2, Docker Compose v2, TaskFlow workspace]
version: 0.1.0
supports: {"node":"24.12.0","express":"5.3.0"}
testedProfile: taskflow-m2
requires: [{"id":"migrations","range":"0.1.0"},{"id":"api-core","range":"0.1.0"}]
optional: []
conflicts: []
related: []
alternatives: []
usedBy: [taskflow]
files: ["api/src/users/password.ts"]
excerpts: []
assets: []
steps: [Installation, Configuration, Integration, Usage, Verification, Security, Troubleshooting, Compatibility]
tests: [auth]
expected: ["A new user returns 201 without a session. Duplicate email returns 409."]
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

Submit an email, display name and password to POST /api/v1/auth/register through the signup form.

## Verification

~~~sh
npm run test:auth
~~~

A new user returns 201 without a session. Duplicate email returns 409.

## Security

Leave password whitespace intact and enforce 15–128 characters.

## Troubleshooting

If signup is disabled confirm the registration flag with the operator.

## Compatibility

Use the TaskFlow 0.1.0 development profile. No alternate stack has completed the compatibility checks yet.
