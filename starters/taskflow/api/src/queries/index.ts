import type { Pool, PoolClient } from "pg";
import type { z } from "zod";
import { filters } from "../../../shared/contracts/index.ts";
export const overdue =
  "status!='done' AND due_date < (now() AT TIME ZONE 'UTC')::date";
export function where(project: string, f: z.output<typeof filters>) {
  const values = [project];
  const parts = ["project_id=$1"];
  function match(condition: string, value?: string) {
    if (value) parts.push(condition.replace("?", "$" + values.push(value)));
  }
  match("status=?", f.status);
  match("priority=?", f.priority);
  match("due_date>=?", f.dueFrom);
  match("due_date<=?", f.dueTo);
  match("strpos(lower(title||chr(10)||description),lower(?))>0", f.q);
  if (f.bucket)
    parts.push(
      { open: "status!='done'", completed: "status='done'", overdue }[f.bucket],
    );
  return { clause: parts.join(" AND "), values };
}
// Only server-defined fragments reach this helper. User input is always bound.
export async function list(
  db: Pool | PoolClient,
  query: string,
  order: string,
  values: string[],
  { page, pageSize }: { page: number; pageSize: number },
  strategy: "reuse" | "indexed" = "reuse",
) {
  const limit = values.length + 1;
  // For ordered task lists PostgreSQL can count without projecting every row
  // and use the project/date index to fetch just the requested page.
  const materialization = strategy === "indexed" ? "NOT MATERIALIZED " : "";
  const sql =
    "WITH matching AS " +
    materialization +
    "(" +
    query +
    `)
SELECT (SELECT count(*)::int FROM matching) AS total,
COALESCE((SELECT json_agg(rows) FROM (
SELECT * FROM matching ORDER BY ` +
    order +
    ` LIMIT $` +
    limit +
    ` OFFSET $` +
    (limit + 1) +
    `) rows),'[]') AS data`;
  const { data, total } = (
    await db.query(sql, [...values, pageSize, (page - 1) * pageSize])
  ).rows[0];
  return { data, meta: { page, pageSize, total } };
}
