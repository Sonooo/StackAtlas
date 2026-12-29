---
schemaVersion: 1
id: actions-ci
title: Validate a clean checkout in Actions
summary: "A push or pull request runs the suites and scans both runtime images with Trivy."
type: component
category: devops
technologies: ["node"]
tags: [delivery, taskflow]
aliases: [C27]
useCases: ["Validate a clean checkout in Actions"]
prerequisites: [Node.js 24.12.0, npm 11.6.2, Docker Compose v2, TaskFlow workspace]
version: 0.1.0
supports: {"node":"24.12.0"}
testedProfile: taskflow-m2
requires: [{"id":"browser-tests","range":"0.1.0"},{"id":"containers","range":"0.1.0"}]
optional: []
conflicts: []
related: []
alternatives: []
usedBy: [taskflow]
files: [".github/workflows/ci.yml"]
excerpts: []
assets: []
steps: [Installation, Configuration, Integration, Usage, Verification, Security, Troubleshooting, Compatibility]
tests: [delivery]
expected: ["A push or pull request runs the suites and scans both runtime images with Trivy."]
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

Complete browser-tests, containers first. Preserve dotfiles and the exact relative paths.

## Usage

A push or pull request runs the suites and scans both runtime images with Trivy.

## Verification

~~~sh
docker compose --profile test run --rm --build tests
~~~

## Security

Use isolated test data and read-only automation permissions. Never commit .env files, dumps or private keys.

## Troubleshooting

If the scanner fails to download its database retry with network access. Patch affected dependencies before promotion.

## Compatibility

Use only the pinned TaskFlow profile and Linux containers. Other platforms require separate testing.
