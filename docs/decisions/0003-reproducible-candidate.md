# 0003 · One input set for delivery and reading

M2 working decision pending review. A server generator would introduce storage and availability dependencies. Use a shared TypeScript planner with pinned ZIP writer for Node and a cancellable browser worker. Version inputs, check the dependency graph and verify the same file hashes before writing either archive. Keep static text lookup for local file readers alongside Pagefind on HTTP. No installation is required to read the snapshot.

```mermaid
flowchart LR
  Source[Reviewed tree and recipe metadata] --> Gate[Schema and hashes]
  Gate -->|invalid| Halt[Stop assembly]
  Gate --> Pack[Locked source pack]
  Pack --> Node[Node canonical ZIP]
  Pack --> Worker[Browser worker]
  Worker --> Named[Named ZIP]
  Gate --> HTML[Static articles]
  HTML --> Reader[Relative offline snapshot]
  Node --> Stage[Isolated Compose]
  Stage --> TLS[Non-root Nginx]
  TLS --> API[Express]
  API --> PG[(PostgreSQL)]
```

Keep the existing host path. Compose injects service addresses only inside containers. Never use the live database or Docker socket for automated tests. Rebuild container candidates from the same manifests and pinned base images. Compare archive bytes independently of image timestamps. A changed input invalidates prior evidence. If a gate fails, preserve prior published artifacts and block promotion.
