import { Failure } from "../errors/index.ts";
import { transaction } from "../db/pool.ts";
import type { Pool, PoolClient } from "pg";
import { z } from "zod";
import type { Project } from "../../../shared/contracts/index.ts";
export const columns =
  'p.id,p.owner_id AS "ownerId",p.name,p.description,p.created_at AS "createdAt",p.updated_at AS "updatedAt"';
export const visible =
  "(p.owner_id=$1 OR EXISTS (SELECT 1 FROM project_members m WHERE m.project_id=p.id AND m.user_id=$1))";
export function permission(
  isOwner: boolean,
  isMember: boolean,
  ownerOnly: boolean,
) {
  if (!isOwner && !isMember) throw new Failure(404, "Project not found");
  if (ownerOnly && !isOwner) throw new Failure(403, "Owner access required");
  return isOwner ? "owner" : "member";
}
export function scoped<T>(
  pool: Pool,
  user: string,
  project: unknown,
  ownerOnly: boolean,
  fn: (c: PoolClient, p: Project) => Promise<T>,
  mode: "mutate" | "read" = "mutate",
) {
  const id = z.uuid().parse(project);
  return transaction(pool, async (c) => {
    const p = (
      await c.query(
        "SELECT " +
          columns +
          " FROM projects p WHERE p.id=$1 " +
          (mode === "read" ? "FOR SHARE" : "FOR UPDATE"),
        [id],
      )
    ).rows[0];
    if (!p) throw new Failure(404, "Project not found");
    const owner = p.ownerId === user;
    const member =
      !owner &&
      Boolean(
        (
          await c.query(
            "SELECT 1 FROM project_members WHERE project_id=$1 AND user_id=$2",
            [id, user],
          )
        ).rowCount,
      );
    return fn(c, { ...p, role: permission(owner, member, ownerOnly) });
  });
}
