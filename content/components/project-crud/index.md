---
schemaVersion: 1
id: project-crud
title: "Projects and membership"
summary: "Let owners edit projects and grant access by registered email."
type: component
category: backend
technologies: ["express","postgresql"]
tags: [api, taskflow]
aliases: [C12]
useCases: ["Create a project and add an existing user by their exact email."]
prerequisites: [Node.js 24.12.0, npm 11.6.2, Docker Compose v2, TaskFlow workspace]
version: 0.1.0
supports: {"express":"5.3.0","postgresql":"17.12"}
testedProfile: taskflow-m1
requires: [{"id":"project-roles","range":"0.1.0"},{"id":"task-query","range":"0.1.0"}]
optional: []
conflicts: []
related: []
alternatives: []
usedBy: [taskflow]
files: ["api/src/projects/index.ts"]
excerpts: []
assets: []
steps: [Installation, Configuration, Integration, Usage, Verification, Security, Troubleshooting, Compatibility]
tests: [api]
expected: ["The member can open the project but cannot delete it."]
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

Load project-roles, task-query first. Keep the directory structure shown under Source files. Complete the api checkpoint in the build guide before running the suite.

## Usage

Create a project and add an existing user by their exact email.

## Verification

~~~sh
npm run test:api
~~~

The member can open the project but cannot delete it.

## Security

Derive ownership from the authenticated session.

## Troubleshooting

Check project membership before diagnosing a 404.

## Compatibility

Use the TaskFlow 0.1.0 development profile. No alternate stack has completed the compatibility checks yet.
