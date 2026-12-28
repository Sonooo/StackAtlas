# 0001 · Verify the workspace before building application features

M0 implementation decision for ADR01–02. Independent review pending.

Use separate npm roots. A single hoisted install would allow a missing starter dependency to pass locally. Two locks add an install but expose export failures immediately. Keep the TaskFlow stack smoke fixture separate from product functionality. Static Astro routes render validated YAML and a restricted Markdown subset as text. Unrestricted MDX would let contributed articles execute at build time.

```mermaid
flowchart LR
    Registry[npm registry] --> Locks[Two locked installs]
    Locks --> Smoke[Isolated compatibility tests]
    Contributor[Untrusted recipe and files] --> Gate[Schema, paths, ownership and hashes]
    Gate -->|invalid| Halt[Stop build]
    Gate -->|valid| Static[Astro static page]
    Static --> Browser[Read offline with no API]
    Browser --> Extract[Recreate starter in empty folder]
    Extract --> Check[Install and strict build]
```

Platform owns the schema and inventory. Documentation owns the recipe. CI verifies the independently reconstructed tree before any promotion. Local evidence never replaces CG05 approvals. Keep release management and browser assembly outside this prototype. On a schema change version the contract, migrate the fixture and rerun negative tests. On failure retain the previous passing build and withhold promotion.
