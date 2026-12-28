import express from "express";
import type { Pool } from "pg";
import { protect, configuration } from "./security/index.ts";
import { fail, handleError } from "./errors/index.ts";
import { identity } from "./sessions/index.ts";
export function createApp(
  pool: Pool,
  install?: (r: express.Router, p: Pool) => void,
  config = configuration(),
) {
  const app = express();
  protect(app, config);
  const api = express.Router();
  api.get("/health/live", (_req, res) => {
    res.json({ status: "ok" });
  });
  api.get("/health/ready", async (_req, res) => {
    try {
      await pool.query(
        "SELECT users.display_name,sessions.token_hash,projects.owner_id,project_members.user_id,tasks.due_date FROM users,sessions,projects,project_members,tasks LIMIT 0",
      );
      res.json({ status: "ready" });
    } catch {
      fail(res, 503, "Database unavailable");
    }
  });
  identity(api, pool, config);
  install?.(api, pool);
  app.use("/api/v1", api);
  app.use((_req, res) => fail(res, 404, "Resource not found"));
  app.use(handleError);
  return app;
}
