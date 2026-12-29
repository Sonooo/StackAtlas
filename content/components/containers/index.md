---
schemaVersion: 1
id: containers
title: Build non-root application images
summary: "The API and web report healthy after migrations. See README.md for Docker-only setup and isolated tests."
type: component
category: devops
technologies: ["node"]
tags: [delivery, taskflow]
aliases: [C26]
useCases: ["Build non-root application images"]
prerequisites: [Node.js 24.12.0, npm 11.6.2, Docker Compose v2, TaskFlow workspace]
version: 0.1.0
supports: {"node":"24.12.0"}
testedProfile: taskflow-m2
requires: [{"id":"workspace","range":"0.1.0"}]
optional: []
conflicts: []
related: []
alternatives: []
usedBy: [taskflow]
files: ["ops/images/Dockerfile","ops/images/web.conf",".dockerignore","tests/container.ts","README.md","FEATURES.md"]
excerpts: []
assets: []
steps: [Installation, Configuration, Integration, Usage, Verification, Security, Troubleshooting, Compatibility]
tests: [delivery]
expected: ["The API and web report healthy after migrations. See README.md for Docker-only setup and isolated tests."]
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

Complete workspace first. Preserve dotfiles and the exact relative paths.

## Usage

The API and web report healthy after migrations. See README.md for Docker-only setup and isolated tests.

## Verification

~~~sh
docker compose up --build -d --wait
~~~

## Security

Use isolated test data and read-only automation permissions. Never commit .env files, dumps or private keys.

## Troubleshooting

Inspect docker compose logs api migrate and check the development ports.

## Compatibility

Use only the pinned TaskFlow profile and Linux containers. Other platforms require separate testing.
