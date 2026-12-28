import { runner } from "node-pg-migrate";
import { database } from "../api/src/db/pool.ts";
import { join } from "node:path";
export async function migrate(count?: number) {
  const pool = database(true);
  try {
    const dbClient = await pool.connect();
    try {
      return await runner({
        dir: join(import.meta.dirname, "migrations"),
        direction: "up",
        dbClient,
        migrationsTable: "taskflow_migrations",
        count,
        singleTransaction: true,
      });
    } finally {
      dbClient.release();
    }
  } finally {
    await pool.end();
  }
}
if (import.meta.main) await migrate();
