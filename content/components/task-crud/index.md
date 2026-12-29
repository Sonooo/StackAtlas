---
schemaVersion: 1
id: task-crud
title: "Task lifecycle"
summary: "Create, edit and remove tasks within a project."
type: component
category: backend
technologies: ["express","postgresql"]
tags: [api, taskflow]
aliases: [C13]
useCases: ["Save a title, choose a priority and clear an existing due date with null."]
prerequisites: [Node.js 24.12.0, npm 11.6.2, Docker Compose v2, TaskFlow workspace]
version: 0.1.0
supports: {"express":"5.3.0","postgresql":"17.12"}
testedProfile: taskflow-m2
requires: [{"id":"project-crud","range":"0.1.0"},{"id":"task-query","range":"0.1.0"}]
optional: []
conflicts: []
related: []
alternatives: []
usedBy: [taskflow]
files: ["api/src/tasks/index.ts"]
excerpts: []
assets: []
steps: [Installation, Configuration, Integration, Usage, Verification, Security, Troubleshooting, Compatibility]
tests: [api]
expected: ["Task edits are scoped to the project and persist on reload."]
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

Load project-crud, task-query first. Keep the directory structure shown under Source files. Complete the api checkpoint in the build guide before running the suite.

## Usage

Save a title, choose a priority and clear an existing due date with null.

## Verification

~~~sh
npm run test:api
~~~

Task edits are scoped to the project and persist on reload.

## Security

Never accept an actor ID from the client.

## Troubleshooting

Use a nonempty title and an actual date or null.

## Compatibility

Use the TaskFlow 0.1.0 development profile. No alternate stack has completed the compatibility checks yet.
