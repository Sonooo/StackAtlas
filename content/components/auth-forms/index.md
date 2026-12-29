---
schemaVersion: 1
id: auth-forms
title: "Sign-up and sign-in forms"
summary: "Register an account, then sign in to the workspace."
type: component
category: frontend
technologies: ["react"]
tags: [web, taskflow]
aliases: [C18]
useCases: ["Open /register on the TaskFlow development host and complete both forms."]
prerequisites: [Node.js 24.12.0, npm 11.6.2, Docker Compose v2, TaskFlow workspace]
version: 0.1.0
supports: {"react":"19.3.1"}
testedProfile: taskflow-m2
requires: [{"id":"registration","range":"0.1.0"},{"id":"sessions","range":"0.1.0"},{"id":"http-client","range":"0.1.0"},{"id":"app-shell","range":"0.1.0"}]
optional: []
conflicts: []
related: []
alternatives: []
usedBy: [taskflow]
files: ["web/src/auth/Account.tsx"]
excerpts: []
assets: []
steps: [Installation, Configuration, Integration, Usage, Verification, Security, Troubleshooting, Compatibility]
tests: [web]
expected: ["Successful registration returns to sign-in. Login opens the dashboard."]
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

Load registration, sessions, http-client, app-shell first. Keep the directory structure shown under Source files. Complete the web checkpoint in the build guide before running the suite.

## Usage

Open /register on the TaskFlow development host and complete both forms.

## Verification

~~~sh
npm run test:web
~~~

Successful registration returns to sign-in. Login opens the dashboard.

## Security

Never persist password fields after submission.

## Troubleshooting

If registration is unavailable check the server registration policy.

## Compatibility

Use the TaskFlow 0.1.0 development profile. No alternate stack has completed the compatibility checks yet.
