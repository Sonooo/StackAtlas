---
schemaVersion: 1
id: project-editor
title: "Project settings and members"
summary: "Edit project details and grant or revoke access from one owner panel."
type: component
category: frontend
technologies: ["react"]
tags: [web, taskflow]
aliases: [C20]
useCases: ["Expand settings on a project you own and add a registered email."]
prerequisites: [Node.js 24.12.0, npm 11.6.2, Docker Compose v2, TaskFlow workspace]
version: 0.1.0
supports: {"react":"19.3.1"}
testedProfile: taskflow-m2
requires: [{"id":"dashboard-data","range":"0.1.0"},{"id":"http-client","range":"0.1.0"},{"id":"app-shell","range":"0.1.0"}]
optional: []
conflicts: []
related: []
alternatives: []
usedBy: [taskflow]
files: ["web/src/projects/Settings.tsx"]
excerpts: []
assets: []
steps: [Installation, Configuration, Integration, Usage, Verification, Security, Troubleshooting, Compatibility]
tests: [web]
expected: ["New members can open the project and lose access on the next request after removal."]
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

Expand settings on a project you own and add a registered email.

## Verification

~~~sh
npm run test:web
~~~

New members can open the project and lose access on the next request after removal.

## Security

Confirm deletion with the project name and affected task count.

## Troubleshooting

Only owners see the settings panel. Check your role before retrying.

## Compatibility

Use the TaskFlow 0.1.0 development profile. No alternate stack has completed the compatibility checks yet.
