---
schemaVersion: 1
id: validation
title: "Shared input validation"
summary: "Validate fields, ISO dates, pagination and permitted values with Zod."
type: component
category: backend
technologies: ["typescript"]
tags: [auth, taskflow]
aliases: [C07]
useCases: ["Parse a task with its title and optional due date before saving."]
prerequisites: [Node.js 24.12.0, npm 11.6.2, Docker Compose v2, TaskFlow workspace]
version: 0.1.0
supports: {"typescript":"5.9.3"}
testedProfile: taskflow-m1
requires: [{"id":"workspace","range":"0.1.0"}]
optional: []
conflicts: []
related: []
alternatives: []
usedBy: [taskflow]
files: ["shared/contracts/index.ts", "shared/contracts/openapi.ts"]
excerpts: []
assets: []
steps: [Installation, Configuration, Integration, Usage, Verification, Security, Troubleshooting, Compatibility]
tests: [auth]
expected: ["Extra keys and invalid dates fail with field-level errors."]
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

Parse a task with its title and optional due date before saving.

## Verification

~~~sh
npm run test:auth
~~~

Extra keys and invalid dates fail with field-level errors.

## Security

Keep server-derived owners out of request schemas.

## Troubleshooting

For rejected dates use a real calendar date in YYYY-MM-DD form.

## Compatibility

Use the TaskFlow 0.1.0 development profile. No alternate stack has completed the compatibility checks yet.
