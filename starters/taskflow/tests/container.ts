import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { database } from "../api/src/db/pool.ts";
import { migrate } from "../db/migrate.ts";
if (process.env.DB_HOST !== "test-db" || process.env.NODE_ENV !== "test")
  throw Error("Use the isolated Compose test profile");
process.env.TASKFLOW_FIXTURE =
  "taskflow-test-" + randomBytes(6).toString("hex");
process.env.SEED_PASSWORD = randomBytes(24).toString("hex");
function run(...args: string[]) {
  execFileSync(process.execPath, args, { stdio: "inherit" });
}
run(
  "node_modules/vitest/vitest.mjs",
  "run",
  "--no-file-parallelism",
  "tests/integration",
  "tests/workspace.test.ts",
);
const admin = database(true);
try {
  await admin.query(
    "DROP SCHEMA public CASCADE; CREATE SCHEMA public; GRANT USAGE ON SCHEMA public TO taskflow_app",
  );
} finally {
  await admin.end();
}
await migrate();
run("node_modules/@playwright/test/cli.js", "test");
