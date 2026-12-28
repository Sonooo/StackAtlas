# 0002 · Static discovery and isolated host development

Proposed implementation for M1, pending review. Reuse the validated catalog as the single article input. A local list and GET query support initial discovery with no hosted index. Pagefind and rich filters follow in B11. The profile is development-only.

```mermaid
flowchart LR
  Source[Recipe and source tree] --> Gate[Schema and ownership]
  Gate --> Static[Astro HTML]
  Gate -->|invalid| Stop[Build fails]
  Browser --> Static
  Browser --> Vite[TaskFlow on localhost 8080]
  Vite -->|same origin API| Express[Express on loopback]
  Express -->|restricted role| PG[(PostgreSQL 17)]
  Migrations -->|admin| PG
  Tests --> Disposable[(Isolated Compose project)]
```

A shared database login would let routine application queries alter tables. Instead separate administrator setup and migration access from runtime DML. Run DB tests against random loopback ports and new project volumes. Host development uses Vite and Express, avoiding application image work before B09. Keep the local portal independent, with no calls to TaskFlow. Verify contracts with Supertest and real browser sessions. For rollback stop host processes, preserve the existing data volume and restore a compatible backup for incompatible schema changes. Do not edit applied SQL.
