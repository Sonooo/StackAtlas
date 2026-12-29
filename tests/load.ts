import { execFileSync } from "node:child_process";
import { randomBytes, randomUUID, createHash } from "node:crypto";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import assert from "node:assert/strict";

const folder = mkdtempSync(join(tmpdir(), "atlas-benchmark-"));
const file = join(folder, "benchmark.yaml");
const project = "benchmark" + randomUUID().slice(0, 8);
const secret = () => randomBytes(32).toString("hex");
const env = {
  ...process.env,
  POSTGRES_PASSWORD: secret(),
  APP_DB_PASSWORD: secret(),
  NODE_ENV: "development",
  APP_ORIGIN: "http://localhost:8080",
};
writeFileSync(
  file,
  JSON.stringify({
    services: {
      db: { cpuset: "0-3", mem_limit: "4g" },
      api: { cpuset: "0-3", mem_limit: "3g" },
      web: { cpuset: "0-3", mem_limit: "1g", ports: ["127.0.0.1::8080"] },
    },
  }),
);
function compose(args: string[], input?: string) {
  return execFileSync(
    "docker",
    [
      "compose",
      "--env-file",
      join(folder, "empty.env"),
      "-p",
      project,
      "-f",
      "compose.yaml",
      "-f",
      file,
      ...args,
    ],
    {
      cwd: "starters/taskflow",
      encoding: "utf8",
      env,
      stdio: ["pipe", "pipe", "inherit"],
      input,
    },
  );
}
writeFileSync(join(folder, "empty.env"), "");
try {
  compose(["up", "--build", "-d", "--wait"]);
  const address = compose(["port", "web", "8080"]).trim();
  assert.match(address, /^127\.0\.0\.1:\d+$/);
  const clients = Array.from({ length: 20 }, () => ({
    id: randomUUID(),
    token: secret(),
  }));
  const owner = clients[0]!.id;
  const board = randomUUID();
  const fixture = clients
    .map(
      ({ id, token }, i) => `
 INSERT INTO users(id,email,display_name,password_hash) VALUES ('${id}','test${i}@example.test','Fixture','$argon2id$unusable');
 INSERT INTO sessions(token_hash,user_id,expires_at) VALUES ('${createHash("sha256").update(token).digest("hex")}','${id}',now()+interval '1 hour');`,
    )
    .join("\n");
  compose(
    [
      "exec",
      "-T",
      "db",
      "psql",
      "-q",
      "-v",
      "ON_ERROR_STOP=1",
      "-U",
      "postgres",
      "-d",
      "taskflow",
    ],
    fixture +
      `
 INSERT INTO projects(id,owner_id,name) VALUES ('${board}','${owner}','Load');
 INSERT INTO project_members SELECT '${board}',id,now() FROM users WHERE id<>'${owner}';
 INSERT INTO tasks(project_id,created_by,title,status)
 SELECT '${board}','${owner}','Item '||n,CASE WHEN n%2=0 THEN 'done' ELSE 'todo' END FROM generate_series(1,10000) n;
 ANALYZE;`,
  );
  for (const mode of ["MATERIALIZED", "NOT MATERIALIZED"]) {
    const sql = `EXPLAIN (ANALYZE,BUFFERS,FORMAT JSON)
 WITH matching AS ${mode} (SELECT *,to_char(due_date,'YYYY-MM-DD') AS due FROM tasks WHERE project_id='${board}')
 SELECT (SELECT count(*) FROM matching), (SELECT json_agg(r) FROM (SELECT * FROM matching ORDER BY created_at DESC,id LIMIT 20) r)`;
    const plan = JSON.parse(
      compose([
        "exec",
        "-T",
        "db",
        "psql",
        "-U",
        "postgres",
        "-d",
        "taskflow",
        "-Atc",
        sql,
      ]),
    )[0];
    console.log({
      mode,
      ms: plan["Execution Time"],
      blocks: plan.Plan["Shared Hit Blocks"],
      orderedIndex: JSON.stringify(plan).includes("tasks_project_date"),
    });
  }
  const samples = { list: [] as number[], dashboard: [] as number[] };
  let errors = 0;
  async function wave(round: number) {
    await Promise.all(
      clients.map(async ({ token }, i) => {
        const kind = (i + round) % 2 ? "list" : "dashboard";
        const path =
          kind === "list" ? "projects/" + board + "/tasks" : "dashboard";
        const t = performance.now();
        try {
          const r = await fetch("http://" + address + "/api/v1/" + path, {
            headers: { cookie: "taskflow-local=" + token },
            signal: AbortSignal.timeout(4000),
          });
          const result = await r.json();
          if (
            !r.ok ||
            !result.data.length ||
            (kind === "list" ? result.meta.total : result.data[0].total) !==
              10000
          )
            errors++;
        } catch {
          errors++;
        }
        samples[kind].push(performance.now() - t);
      }),
    );
  }
  // Stay below the real per-IP limiter, including the excluded warm-up.
  await wave(0);
  assert.equal(errors, 0, "Warm-up failed");
  samples.list.length = samples.dashboard.length = 0;
  await delay(12000);
  const start = performance.now();
  for (let round = 0; round < 25; round++) {
    await wave(round);
    await delay(Math.max(0, start + (round + 1) * 12000 - performance.now()));
  }
  const p95 = (rows: number[]) =>
    Math.ceil(rows.sort((a, b) => a - b)[Math.ceil(rows.length * 0.95) - 1]!);
  const list = p95(samples.list),
    dashboard = p95(samples.dashboard);
  console.log(
    JSON.stringify({
      elapsedSeconds: Math.round((performance.now() - start) / 1000),
      listP95Ms: list,
      dashboardP95Ms: dashboard,
      requests: 500,
      errors,
    }),
  );
  assert(
    errors < 5 && list <= 400 && dashboard <= 400,
    "NFR04 threshold exceeded",
  );
} finally {
  compose(["down", "--volumes", "--rmi", "local"]);
  rmSync(folder, { recursive: true, force: true });
}
