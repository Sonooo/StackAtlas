---
schemaVersion: 1
id: task-list
title: "Task board and filters"
summary: "Connect the responsive client, shareable filters and local development proxy."
type: component
category: frontend
technologies: ["react","vite"]
tags: [web, taskflow]
aliases: [C22]
useCases: ["After migrations run npm run dev and open http://localhost:8080. Set filters, edit a task and return to the board."]
prerequisites: [Node.js 24.12.0, npm 11.6.2, Docker Compose v2, TaskFlow workspace]
version: 0.1.0
supports: {"react":"19.3.1","vite":"8.4.6"}
testedProfile: taskflow-m1
requires: [{"id":"auth-forms","range":"0.1.0"},{"id":"dashboard","range":"0.1.0"},{"id":"project-editor","range":"0.1.0"},{"id":"task-editor","range":"0.1.0"}]
optional: []
conflicts: []
related: []
alternatives: []
usedBy: [taskflow]
files: ["web/src/tasks/list/Board.tsx","web/src/main.tsx","web/index.html","web/vite.config.ts","dev.ts","playwright.config.ts","tests/e2e/collaboration.spec.ts"]
excerpts: []
assets: []
steps: [Installation, Configuration, Integration, Usage, Verification, Security, Troubleshooting, Compatibility]
tests: [web]
expected: ["The mobile member completes a task and loses access when the owner removes them."]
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

Load auth-forms, dashboard, project-editor, task-editor first. Keep the directory structure shown under Source files. Complete the web checkpoint in the build guide before running the suite.

## Usage

After migrations run npm run dev and open http://localhost:8080. Set filters, edit a task and return to the board.

## Verification

~~~sh
npm run test:web
~~~

The mobile member completes a task and loses access when the owner removes them.

## Security

Use the development proxy only on loopback. Never expose Vite as a public production service.

## Troubleshooting

Install Chromium with npx playwright install chromium --only-shell before testing. Check port 18180 is free.

## Compatibility

Use the TaskFlow 0.1.0 development profile. No alternate stack has completed the compatibility checks yet.
