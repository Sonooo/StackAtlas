---
schemaVersion: 1
id: task-editor
title: "Task editor"
summary: "Create tasks, change their status and clear calendar dates."
type: component
category: frontend
technologies: ["react"]
tags: [web, taskflow]
aliases: [C21]
useCases: ["Open a task, clear its due date and save."]
prerequisites: [Node.js 24.12.0, npm 11.6.2, Docker Compose v2, TaskFlow workspace]
version: 0.1.0
supports: {"react":"19.3.1"}
testedProfile: taskflow-m1
requires: [{"id":"dashboard-data","range":"0.1.0"},{"id":"http-client","range":"0.1.0"},{"id":"app-shell","range":"0.1.0"}]
optional: []
conflicts: []
related: []
alternatives: []
usedBy: [taskflow]
files: ["web/src/tasks/editor/Editor.tsx"]
excerpts: []
assets: []
steps: [Installation, Configuration, Integration, Usage, Verification, Security, Troubleshooting, Compatibility]
tests: [web]
expected: ["Saving sends a null date and returns to the previously filtered list."]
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

Load dashboard-data, http-client, app-shell first. Keep the directory structure shown under Source files. Complete the web checkpoint in the build guide before running the suite.

## Usage

Open a task, clear its due date and save.

## Verification

~~~sh
npm run test:web
~~~

Saving sends a null date and returns to the previously filtered list.

## Security

Confirm deletion and preserve other fields on failure.

## Troubleshooting

A completed task leaves the open bucket. Reset filters to find it.

## Compatibility

Use the TaskFlow 0.1.0 development profile. No alternate stack has completed the compatibility checks yet.
