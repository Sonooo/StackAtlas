import type { Router } from "express";
import type { Pool } from "pg";
import { paging } from "../../../shared/contracts/index.ts";
import { visible } from "../access/index.ts";
import { projects } from "../projects/index.ts";
import { tasks } from "../tasks/index.ts";
import { list, overdue } from "../queries/index.ts";
export function domain(api: Router, pool: Pool) {
  projects(api, pool);
  tasks(api, pool);
  api.get("/dashboard", async (req, res) => {
    const query =
      `SELECT p.id,p.name,p.created_at AS "createdAt",
CASE WHEN p.owner_id=$1 THEN 'owner' ELSE 'member' END AS role,
counts.*
FROM projects p CROSS JOIN LATERAL (
SELECT count(*)::int AS total,
count(*) FILTER(WHERE status!='done')::int AS open,
count(*) FILTER(WHERE status='done')::int AS completed,
count(*) FILTER(WHERE ` +
      overdue +
      `)::int AS overdue
FROM tasks t WHERE p.id=t.project_id) counts WHERE ` +
      visible;
    res.json(
      await list(
        pool,
        query,
        '"createdAt" DESC,id',
        [res.locals.user.id],
        paging.parse(req.query),
      ),
    );
  });
}
