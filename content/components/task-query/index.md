---
schemaVersion: 1
id: task-query
title: "Task filters and pagination"
summary: "Combine text search, priority, date and status filters with stable ordering."
type: component
category: database
technologies: ["postgresql"]
tags: [api, taskflow]
aliases: [C14]
useCases: ["Filter a project by overdue tasks and a literal substring."]
prerequisites: [Node.js 24.12.0, npm 11.6.2, Docker Compose v2, TaskFlow workspace]
version: 0.1.0
supports: {"postgresql":"17.12"}
testedProfile: taskflow-m2
requires: [{"id":"project-roles","range":"0.1.0"}]
optional: []
conflicts: []
related: []
alternatives: []
usedBy: [taskflow]
files: ["api/src/queries/index.ts"]
excerpts: []
assets: []
steps: [Installation, Configuration, Integration, Usage, Verification, Security, Troubleshooting, Compatibility]
tests: [api]
expected: ["Filtering treats a percent sign literally. Out-of-range pages retain the total count."]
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

The ordered task page uses the project and date index. Count and page queries share one statement snapshot. Test tied timestamps and out-of-range pages before changing ordering.

Load project-roles first. Keep the directory structure shown under Source files. Complete the api checkpoint in the build guide before running the suite.

## Usage

Filter a project by overdue tasks and a literal substring.

## Verification

~~~sh
npm run test:api
~~~

Filtering treats a percent sign literally. Out-of-range pages retain the total count.

## Security

Bind user values and pass only server-owned SQL fragments.

## Troubleshooting

Check date bounds and reset page to 1 after changing filters.

## Compatibility

Use the TaskFlow 0.1.0 development profile. No alternate stack has completed the compatibility checks yet.
