import { database, transaction } from "../../api/src/db/pool.ts";
import { hash, argon2id } from "argon2";
const project = "00000000-0000-4000-a000-000000000001";
export async function seed() {
  if (!["development", "test"].includes(process.env.NODE_ENV ?? ""))
    throw Error("Seeding is restricted to development and test");
  const password = process.env.SEED_PASSWORD;
  if (!password || password.length < 15 || password.length > 128)
    throw Error("Set SEED_PASSWORD (15–128 characters)");
  const pool = database();
  try {
    await transaction(pool, async (c) => {
      await c.query("SELECT pg_advisory_xact_lock(80124)");
      if (
        (await c.query("SELECT id FROM projects WHERE id=$1", [project]))
          .rowCount
      )
        return;
      const ids: string[] = [];
      for (const name of ["Owner", "Member"]) {
        const digest = await hash(password, {
          type: argon2id,
          memoryCost: 19456,
          timeCost: 2,
          parallelism: 1,
        });
        const email = name.toLowerCase() + "@example.test";
        const result = await c.query(
          "INSERT INTO users(email,display_name,password_hash) VALUES ($1,$2,$3) ON CONFLICT(email) DO NOTHING RETURNING id",
          [email, name, digest],
        );
        const id = result.rows[0]?.id;
        if (!id)
          throw Error("Seed email in use. Use a fresh development database.");
        ids.push(id);
      }
      await c.query(
        "INSERT INTO projects (id,owner_id,name,description) VALUES ($1,$2,'Product launch','Coordinate the first public release.')",
        [project, ids[0]],
      );
      await c.query("INSERT INTO project_members VALUES ($1,$2)", [
        project,
        ids[1],
      ]);
      await c.query(
        `INSERT INTO tasks(project_id,created_by,title,status,priority,due_date) VALUES
($1,$2,'Review launch checklist','todo','high',(now() AT TIME ZONE 'UTC')::date-1),
($1,$2,'Draft announcement','in_progress','medium',(now() AT TIME ZONE 'UTC')::date),
($1,$2,'Collect feedback','done','low',NULL)`,
        [project, ids[0]],
      );
    });
  } finally {
    await pool.end();
  }
}
if (import.meta.main) await seed();
