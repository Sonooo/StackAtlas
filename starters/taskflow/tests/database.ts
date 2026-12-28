import { randomBytes } from "node:crypto";
import { execFileSync } from "node:child_process";
const key = () => randomBytes(24).toString("hex");
const project = "taskflow-test-" + key().slice(0, 12);
const env = {
  ...process.env,
  NODE_ENV: "test",
  DB_HOST: "127.0.0.1",
  POSTGRES_PASSWORD: key(),
  APP_DB_PASSWORD: key(),
  SEED_PASSWORD: key(),
  DB_PORT: "0",
  TASKFLOW_FIXTURE: project,
};
function compose(...args: string[]) {
  return execFileSync(
    "docker",
    [
      "compose",
      "--project-name",
      project,
      "-f",
      "compose.yaml",
      "-f",
      "compose.override.yaml",
      ...args,
    ],
    { env, encoding: "utf8", timeout: 150000 },
  );
}
const run = (...args: string[]) =>
  execFileSync(process.execPath, args, { stdio: "inherit", env });
const suite = process.argv[2] ?? "database";
try {
  compose("up", "--wait", "db");
  env.DB_PORT = compose("port", "db", "5432").trim().split(":").at(-1)!;
  if (suite === "browser") {
    run("db/migrate.ts");
    run("node_modules/@playwright/test/cli.js", "test");
  } else {
    const specs = suite === "all" ? ["database", "auth", "api"] : [suite];
    run(
      "node_modules/vitest/vitest.mjs",
      "run",
      "--no-file-parallelism",
      ...(suite === "all" ? ["--coverage"] : []),
      ...specs.map((s) => "tests/integration/" + s + ".test.ts"),
    );
  }
} finally {
  compose("down", "--volumes");
}
