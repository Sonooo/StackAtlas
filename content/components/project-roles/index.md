---
schemaVersion: 1
id: project-roles
title: "Project permissions"
summary: "Enforce owner and member permissions with project-scoped access checks."
type: component
category: backend
technologies: ["express","postgresql"]
tags: [auth, taskflow]
aliases: [C11, RBAC]
useCases: ["Use a member session for a task edit and compare with a project deletion attempt."]
prerequisites: [Node.js 24.12.0, npm 11.6.2, Docker Compose v2, TaskFlow workspace]
version: 0.1.0
supports: {"express":"5.3.0","postgresql":"17.12"}
testedProfile: taskflow-m2
requires: [{"id":"sessions","range":"0.1.0"}]
optional: []
conflicts: []
related: []
alternatives: []
usedBy: [taskflow]
files: ["api/src/access/index.ts"]
excerpts: []
assets: []
steps: [Installation, Configuration, Integration, Usage, Verification, Security, Troubleshooting, Compatibility]
tests: [auth]
expected: ["Members may edit tasks. Project deletion requires the owner."]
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

Load sessions first. Keep the directory structure shown under Source files. Complete the auth checkpoint in the build guide before running the suite.

## Usage

Use a member session for a task edit and compare with a project deletion attempt.

## Verification

~~~sh
npm run test:auth
~~~

Members may edit tasks. Project deletion requires the owner.

## Security

List reads hold a shared project lock during authorization. Mutations keep the default exclusive lock. Never opt writes into the read path.

Lock the project and verify membership within the transaction.

## Troubleshooting

A missing project or revoked membership returns 404.

## Compatibility

Use the TaskFlow 0.1.0 development profile. No alternate stack has completed the compatibility checks yet.
