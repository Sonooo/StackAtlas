import type { Router } from "express";
import type { Pool } from "pg";
import { z } from "zod";
import {
  membership,
  paging,
  project,
  projectPatch,
} from "../../../shared/contracts/index.ts";
import { columns, visible, scoped } from "../access/index.ts";
import { Failure } from "../errors/index.ts";
import { list } from "../queries/index.ts";
const path = "/projects/:projectId";
export function projects(api: Router, pool: Pool) {
  api.get("/projects", async (req, res) => {
    res.json(
      await list(
        pool,
        "SELECT " +
          columns +
          ",CASE WHEN owner_id=$1 THEN 'owner' ELSE 'member' END AS role FROM projects p WHERE " +
          visible,
        '"createdAt" DESC,id',
        [res.locals.user.id],
        paging.parse(req.query),
      ),
    );
  });
  api.post("/projects", async (req, res) => {
    const { name, description } = project.parse(req.body);
    const p = (
      await pool.query(
        "INSERT INTO projects AS p(owner_id,name,description) VALUES ($1,$2,$3) RETURNING " +
          columns,
        [res.locals.user.id, name, description ?? ""],
      )
    ).rows[0];
    res
      .location("/api/v1/projects/" + p.id)
      .status(201)
      .json({ data: { ...p, role: "owner" } });
  });
  api.get(path, async (req, res) => {
    res.json({
      data: await scoped(
        pool,
        res.locals.user.id,
        req.params.projectId,
        false,
        async (_, p) => p,
      ),
    });
  });
  api.patch(path, async (req, res) => {
    const changes = projectPatch.parse(req.body);
    const data = await scoped(
      pool,
      res.locals.user.id,
      req.params.projectId,
      true,
      async (c, p) => {
        const { name, description } = { ...p, ...changes };
        const updated = await c.query(
          "UPDATE projects AS p SET name=$1,description=$2,updated_at=now() WHERE id=$3 RETURNING " +
            columns,
          [name, description, p.id],
        );
        return { ...updated.rows[0], role: "owner" };
      },
    );
    res.json({ data });
  });
  api.delete(path, async (req, res) => {
    await scoped(pool, res.locals.user.id, req.params.projectId, true, (c, p) =>
      c.query("DELETE FROM projects WHERE id=$1", [p.id]),
    );
    res.status(204).end();
  });
  api.get(path + "/members", async (req, res) => {
    res.json(
      await scoped(
        pool,
        res.locals.user.id,
        req.params.projectId,
        true,
        (c, p) =>
          list(
            c,
            'SELECT u.id,u.email,u.display_name AS "displayName",m.added_at AS "addedAt" FROM project_members m JOIN users u ON u.id=m.user_id WHERE project_id=$1',
            '"addedAt" DESC,id',
            [p.id],
            paging.parse(req.query),
          ),
      ),
    );
  });
  api.post(path + "/members", async (req, res) => {
    const { email } = membership.parse(req.body);
    const member = await scoped(
      pool,
      res.locals.user.id,
      req.params.projectId,
      true,
      async (c, p) => {
        const user = (
          await c.query(
            'SELECT id,email,display_name AS "displayName" FROM users WHERE email=$1',
            [email],
          )
        ).rows[0];
        if (!user)
          throw new Failure(404, "No registered account with that email");
        if (user.id === p.ownerId)
          throw new Failure(409, "Owner already has access");
        await c.query(
          "INSERT INTO project_members(project_id,user_id) VALUES($1,$2)",
          [p.id, user.id],
        );
        return user;
      },
    );
    res
      .location(req.path.replace(/^/, "/api/v1") + "/" + member.id)
      .status(201)
      .json({ data: member });
  });
  api.delete(path + "/members/:userId", async (req, res) => {
    await scoped(
      pool,
      res.locals.user.id,
      req.params.projectId,
      true,
      async (c, p) => {
        const id = z.uuid().parse(req.params.userId);
        if (id === p.ownerId) throw new Failure(403, "Cannot remove the owner");
        if (
          !(
            await c.query(
              "DELETE FROM project_members WHERE project_id=$1 AND user_id=$2",
              [p.id, id],
            )
          ).rowCount
        )
          throw new Failure(404, "Member not found");
      },
    );
    res.status(204).end();
  });
}
