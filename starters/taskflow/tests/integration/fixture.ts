import { beforeAll, afterAll } from "vitest";
import { database } from "../../api/src/db/pool.ts";
import { migrate } from "../../db/migrate.ts";
if (
  !/^taskflow-test-[a-f0-9]{12}$/.test(process.env.TASKFLOW_FIXTURE ?? "") ||
  process.env.NODE_ENV !== "test" ||
  !process.env.DB_PORT
)
  throw Error("Use the isolated database harness");
export const admin = database(true);
export const db = database();
beforeAll(async () => {
  await admin.query(
    "DROP SCHEMA public CASCADE; CREATE SCHEMA public; GRANT USAGE ON SCHEMA public TO taskflow_app",
  );
});
afterAll(async () => {
  await Promise.all([admin.end(), db.end()]);
});
export async function prepare() {
  await migrate();
}
