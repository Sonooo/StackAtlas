---
schemaVersion: 1
id: workspace
title: TaskFlow workspace
summary: Set up an independent TypeScript workspace and prove the client and server dependencies work together.
type: component
category: devops
technologies: [node, npm, typescript]
tags: [setup, tooling]
aliases: [C01, monorepo]
useCases: [Start a clean TaskFlow checkout, Diagnose a toolchain mismatch before adding a database]
prerequisites: [Node.js 24.12.0, npm 11.6.2, Registry access for the first install]
version: 0.1.0
supports:
  node: 24.12.0
  npm: 11.6.2
  typescript: 5.9.3
testedProfile: taskflow-m2
requires: []
optional: []
conflicts: []
related: []
alternatives: []
usedBy: [taskflow]
files:
  - .gitignore
  - .env.example
  - .npmrc
  - LICENSE
  - api/package.json
  - package-lock.json
  - package.json
  - setup.ts
  - tests/workspace.test.ts
  - tests/sample.css
  - tsconfig.json
  - vitest.config.ts
  - web/package.json
excerpts:
  - path: package.json
    region: whole-file
assets: []
steps: [Installation, Configuration, Integration, Usage, Verification, Security, Troubleshooting, Compatibility]
tests: [strict-build, stack-smoke]
expected: [Strict build exits with code 0, Both workspace smoke tests pass]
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

Start in an empty folder. Save all files from the source list using the exact relative paths shown, including both dotfiles. If using the StackAtlas repository, open starters/taskflow instead. Run the following in that folder in PowerShell or a POSIX shell.

~~~sh
npm ci
~~~

## Configuration

No services are needed for the workspace tests. For later checkpoints run npm run setup once to create a private development .env. Never commit this file. The web and api manifests declare their dependencies.

## Integration

Keep this directory outside other npm workspace globs. Install once at its root for both packages. C01 has no prerequisite StackAtlas components. Keep the lock when adding later recipes.

## Usage

Check the strict TypeScript build. A successful run reports no type errors and emits no application bundle.

~~~sh
npm run build
~~~

## Verification

Run the isolated fixtures. The first checks an Express response with Zod and verifies React escapes text. The second compiles a Tailwind utility through Vite in memory.

~~~sh
npm test
~~~

After completing the foundation checkpoint run npm run test:db with Docker running. It creates and removes a disposable database.

## Security

Review manifests and dependency changes before installation. Use a disposable development directory. Never add tokens to .npmrc or credentials to examples. The test server is temporary.

## Troubleshooting

For EBADENGINE, compare node --version and npm --version with the prerequisites. For a lock mismatch restore the matching manifests and lock together. For missing workspace packages check the api and web subdirectories and run the install from their parent.

## Compatibility

This is the foundation for the TaskFlow profile. No alternate workspace is verified yet. Continue to the TaskFlow build guide for database and application recipes.
