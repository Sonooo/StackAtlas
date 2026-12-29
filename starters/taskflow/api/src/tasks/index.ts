import type { Router } from "express";
import type { Pool } from "pg";
import { z } from "zod";
import { filters, task, taskPatch } from "../../../shared/contracts/index.ts";
import { scoped } from "../access/index.ts";
import { list, where } from "../queries/index.ts";
import { Failure } from "../errors/index.ts";
const columns =
  'id,project_id AS "projectId",created_by AS "createdBy",title,description,status,priority,to_char(due_date,\'YYYY-MM-DD\') AS "dueDate",created_at AS "createdAt",updated_at AS "updatedAt"';
const path = "/projects/:projectId/tasks";
const detail = path + "/:taskId";
export function tasks(api: Router, pool: Pool) {
  api.get(path, async (req, res) => {
    const params = filters.parse(req.query);
    res.json(
      await scoped(
        pool,
        res.locals.user.id,
        req.params.projectId,
        false,
        (c, p) => {
          const { clause, values } = where(p.id, params);
          return list(
            c,
            "SELECT " + columns + " FROM tasks WHERE " + clause,
            '"createdAt" DESC,id',
            values,
            params,
            "indexed",
          );
        },
        "read",
      ),
    );
  });
  api.post(path, async (req, res) => {
    const t = task.parse(req.body);
    const data = await scoped(
      pool,
      res.locals.user.id,
      req.params.projectId,
      false,
      async (c, p) => {
        return (
          await c.query(
            "INSERT INTO tasks(project_id,created_by,title,description,status,priority,due_date) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING " +
              columns,
            [
              p.id,
              res.locals.user.id,
              t.title,
              t.description ?? "",
              t.status ?? "todo",
              t.priority ?? "medium",
              t.dueDate,
            ],
          )
        ).rows[0];
      },
    );
    res
      .location("/api/v1" + req.path + "/" + data.id)
      .status(201)
      .json({ data });
  });
  api.route(detail).get(readOrWrite).patch(readOrWrite).delete(readOrWrite);
  async function readOrWrite(
    req: import("express").Request,
    res: import("express").Response,
  ) {
    const taskId = z.uuid().parse(req.params.taskId);
    const data = await scoped(
      pool,
      res.locals.user.id,
      req.params.projectId,
      false,
      async (c, p) => {
        const keys = [taskId, p.id];
        const match = " WHERE id=$1 AND project_id=$2";
        const current = (
          await c.query("SELECT " + columns + " FROM tasks" + match, keys)
        ).rows[0];
        if (!current) throw new Failure(404, "Task not found");
        if (req.method === "DELETE") {
          await c.query("DELETE FROM tasks" + match, keys);
          return;
        }
        if (req.method === "PATCH") {
          const t = { ...current, ...taskPatch.parse(req.body) };
          return (
            await c.query(
              "UPDATE tasks SET title=$3,description=$4,status=$5,priority=$6,due_date=$7,updated_at=now()" +
                match +
                " RETURNING " +
                columns,
              [
                ...keys,
                t.title,
                t.description,
                t.status,
                t.priority,
                t.dueDate,
              ],
            )
          ).rows[0];
        }
        return current;
      },
    );
    if (req.method === "DELETE") res.status(204).end();
    else res.json({ data });
  }
}
