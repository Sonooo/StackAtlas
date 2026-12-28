import { expect, test } from "vitest";
import { admin, db } from "./fixture.ts";
import { migrate } from "../../db/migrate.ts";
import { seed } from "../../db/seed/index.ts";
import { transaction } from "../../api/src/db/pool.ts";
import { randomUUID } from "node:crypto";

test("upgrades a populated previous schema, repeats safely and keeps runtime restricted", async () => {
  expect(await migrate(1)).toHaveLength(1);
  const user = randomUUID();
  await admin.query(
    "INSERT INTO users(id,email,display_name,password_hash) VALUES($1,'existing@example.test','Existing','$argon2id$fixture')",
    [user],
  );
  expect(await migrate()).toHaveLength(1);
  expect(await migrate()).toHaveLength(0);
  expect((await db.query("SELECT id FROM users")).rows).toEqual([{ id: user }]);
  await expect(
    db.query("CREATE TABLE forbidden (n int)"),
  ).rejects.toMatchObject({ code: "42501" });
  await admin.query("DELETE FROM users WHERE id=$1", [user]);
});
test("rejects production seeds, creates exactly one set, checks constraints and releases a failed transaction", async () => {
  process.env.NODE_ENV = "production";
  try {
    await expect(seed()).rejects.toThrow("restricted");
  } finally {
    process.env.NODE_ENV = "test";
  }
  expect((await db.query("SELECT id FROM users")).rowCount).toBe(0);
  await seed();
  await seed();
  for (const [table, n] of Object.entries({
    users: 2,
    projects: 1,
    project_members: 1,
    tasks: 3,
  })) {
    expect((await db.query("SELECT * FROM " + table)).rowCount).toBe(n);
  }
  await expect(
    db.query("INSERT INTO project_members SELECT * FROM project_members"),
  ).rejects.toMatchObject({ code: "23505" });
  await expect(
    transaction(db, async (c) => {
      await c.query("UPDATE projects SET name=$1", ["Changed"]);
      await c.query("UPDATE tasks SET status='invalid'");
    }),
  ).rejects.toMatchObject({ code: "23514" });
  expect(db.idleCount).toBe(db.totalCount);
  expect((await db.query("SELECT name FROM projects")).rows[0].name).toBe(
    "Product launch",
  );
  expect(
    (
      await db.query(
        "SELECT count(*)::int AS n FROM tasks WHERE due_date<(now() AT TIME ZONE 'UTC')::date AND status!='done'",
      )
    ).rows[0].n,
  ).toBe(1);
});
