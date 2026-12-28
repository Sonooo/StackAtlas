---
schemaVersion: 1
id: app-shell
title: "Responsive application shell"
summary: "Share navigation, themes, status messages and pagination across screens."
type: component
category: frontend
technologies: ["react","tailwind"]
tags: [web, taskflow]
aliases: [C17]
useCases: ["Change the appearance setting and revisit the dashboard."]
prerequisites: [Node.js 24.12.0, npm 11.6.2, Docker Compose v2, TaskFlow workspace]
version: 0.1.0
supports: {"react":"19.3.1","tailwind":"4.3.5"}
testedProfile: taskflow-m1
requires: [{"id":"workspace","range":"0.1.0"},{"id":"http-client","range":"0.1.0"}]
optional: []
conflicts: []
related: []
alternatives: []
usedBy: [taskflow]
files: ["web/src/layout/Shell.tsx","web/src/layout/style.css"]
excerpts: []
assets: []
steps: [Installation, Configuration, Integration, Usage, Verification, Security, Troubleshooting, Compatibility]
tests: [web]
expected: ["Theme preference persists while session details remain in memory."]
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

Load workspace, http-client first. Keep the directory structure shown under Source files. Complete the web checkpoint in the build guide before running the suite.

## Usage

Change the appearance setting and revisit the dashboard.

## Verification

~~~sh
npm run test:web
~~~

Theme preference persists while session details remain in memory.

## Security

Save only the theme in local storage.

## Troubleshooting

If preferences are blocked the in-memory selection still works.

## Compatibility

Use the TaskFlow 0.1.0 development profile. No alternate stack has completed the compatibility checks yet.
