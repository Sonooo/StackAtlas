---
schemaVersion: 1
id: production-proxy
title: Deploy with TLS and restore PostgreSQL
summary: "The production configuration validates. Follow ops/deploy/README.md for certificate setup, HTTP 200 readiness and recovery."
type: component
category: devops
technologies: ["node"]
tags: [delivery, taskflow]
aliases: [C28]
useCases: ["Deploy with TLS and restore PostgreSQL"]
prerequisites: [Node.js 24.12.0, npm 11.6.2, Docker Compose v2, TaskFlow workspace]
version: 0.1.0
supports: {"node":"24.12.0"}
testedProfile: taskflow-m2
requires: [{"id":"compose","range":"0.1.0"},{"id":"containers","range":"0.1.0"}]
optional: []
conflicts: []
related: []
alternatives: []
usedBy: [taskflow]
files: ["ops/deploy/compose.yaml","ops/deploy/tls.conf","ops/deploy/README.md"]
excerpts: []
assets: []
steps: [Installation, Configuration, Integration, Usage, Verification, Security, Troubleshooting, Compatibility]
tests: [delivery]
expected: ["The production configuration validates. Follow ops/deploy/README.md for certificate setup, HTTP 200 readiness and recovery."]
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

Use a private production environment file as described in the deployment guide. Set TLS_DIR to a protected certificate directory.

## Integration

Complete compose, containers first. Preserve dotfiles and the exact relative paths.

## Usage

The production configuration validates. Follow ops/deploy/README.md for certificate setup, HTTP 200 readiness and recovery.

## Verification

~~~sh
docker compose -f compose.yaml -f ops/deploy/compose.yaml config --quiet
~~~

## Security

Use isolated test data and read-only automation permissions. Never commit .env files, dumps or private keys.

## Troubleshooting

Check TLS_DIR permissions for UID 101, APP_ORIGIN and ALLOW_REGISTRATION. Restore only into a fresh volume.

## Compatibility

Use only the pinned TaskFlow profile and Linux containers. Other platforms require separate testing.
