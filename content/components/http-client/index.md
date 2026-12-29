---
schemaVersion: 1
id: http-client
title: "Typed HTTP requests"
summary: "Load API results and handle retries without repeating writes."
type: component
category: frontend
technologies: ["typescript","react"]
tags: [web, taskflow]
aliases: [C16]
useCases: ["Use the read hook for lists and action state for submissions. Retry a failed read explicitly."]
prerequisites: [Node.js 24.12.0, npm 11.6.2, Docker Compose v2, TaskFlow workspace]
version: 0.1.0
supports: {"typescript":"5.9.3","react":"19.3.1"}
testedProfile: taskflow-m2
requires: [{"id":"workspace","range":"0.1.0"}]
optional: []
conflicts: []
related: []
alternatives: []
usedBy: [taskflow]
files: ["web/src/http/client.ts"]
excerpts: []
assets: []
steps: [Installation, Configuration, Integration, Usage, Verification, Security, Troubleshooting, Compatibility]
tests: [web]
expected: ["Aborted reads cannot overwrite a newer result. Expiry sends the user to login."]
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

Load workspace first. Keep the directory structure shown under Source files. Complete the web checkpoint in the build guide before running the suite.

## Usage

Use the read hook for lists and action state for submissions. Retry a failed read explicitly.

## Verification

~~~sh
npm run test:web
~~~

Aborted reads cannot overwrite a newer result. Expiry sends the user to login.

## Security

Use same-origin requests and keep session tokens outside client code.

## Troubleshooting

If a network request fails check the development proxy and API readiness.

## Compatibility

Use the TaskFlow 0.1.0 development profile. No alternate stack has completed the compatibility checks yet.
