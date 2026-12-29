---
schemaVersion: 1
id: browser-tests
title: Test collaboration in two browsers
summary: "An owner invites a member, the member edits a task and removal revokes access."
type: component
category: devops
technologies: ["node"]
tags: [delivery, taskflow]
aliases: [C25]
useCases: ["Test collaboration in two browsers"]
prerequisites: [Node.js 24.12.0, npm 11.6.2, Docker Compose v2, TaskFlow workspace]
version: 0.1.0
supports: {"node":"24.12.0"}
testedProfile: taskflow-m2
requires: [{"id":"seed","range":"0.1.0"},{"id":"task-list","range":"0.1.0"},{"id":"vitest-fixtures","range":"0.1.0"}]
optional: []
conflicts: []
related: []
alternatives: []
usedBy: [taskflow]
files: ["tests/e2e/collaboration.spec.ts"]
excerpts: []
assets: []
steps: [Installation, Configuration, Integration, Usage, Verification, Security, Troubleshooting, Compatibility]
tests: [delivery]
expected: ["An owner invites a member, the member edits a task and removal revokes access."]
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

Restore the files below from the root of your TaskFlow project. Complete the first four manual checkpoints.

## Configuration

Use npm run setup once for local development. Keep generated passwords private. Install Docker with Compose v2.

## Integration

Complete seed, task-list, vitest-fixtures first. Preserve dotfiles and the exact relative paths.

## Usage

An owner invites a member, the member edits a task and removal revokes access.

## Verification

~~~sh
npm run test:web
~~~

## Security

Use isolated test data and read-only automation permissions. Never commit .env files, dumps or private keys.

## Troubleshooting

Install Chromium with npx --no-install playwright install chromium. Free port 18180 before retrying.

## Compatibility

Use only the pinned TaskFlow profile and Linux containers. Other platforms require separate testing.
