import { taskFlowAccess } from "./matrix.ts";
import { execFileSync } from "node:child_process";
import { randomUUID, createHash } from "node:crypto";
import {
  mkdtempSync,
  readFileSync,
  mkdirSync,
  writeFileSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, resolve, sep } from "node:path";
import { unzipSync } from "fflate";
import assert from "node:assert/strict";
import { request } from "@playwright/test";
import { loadCatalog } from "../packages/contracts/catalog.ts";

const root = mkdtempSync(join(tmpdir(), "StackAtlas drill "));
const cwd = join(root, "taskflow-0.1.0");
const project = "drill" + randomUUID().slice(0, 8);
const tls = join(root, "cert");
const env = {
  ...process.env,
  DB_PORT: "0",
  WEB_PORT: "18089",
  APP_ORIGIN: "http://localhost:18089",
  TLS_BIND: "127.0.0.1:18449",
  TLS_DIR: tls,
  ALLOW_REGISTRATION: "true",
};
const local = ["-f", "compose.yaml", "-f", "compose.override.yaml"];
const prod = ["-f", "compose.yaml", "-f", "ops/deploy/compose.yaml"];
const restore = ["-f", "compose.yaml"];
function compose(profile: string[], args: string[], input?: Buffer) {
  return execFileSync(
    "docker",
    [
      "compose",
      "-p",
      profile === restore ? project + "restore" : project,
      ...profile,
      ...args,
    ],
    { cwd, env, input, stdio: ["pipe", "pipe", "inherit"], maxBuffer: 8e6 },
  );
}
const sql = [
  "exec",
  "-T",
  "db",
  "psql",
  "-U",
  "postgres",
  "-d",
  "taskflow",
  "-Atc",
  "SELECT title FROM tasks ORDER BY title",
];
const up = ["up", "--build", "-d", "--wait", "--wait-timeout", "160"];
let started = false;
try {
  const base = "apps/portal/dist/r/0.1.0/downloads/taskflow-0.1.0";
  const zip = readFileSync(base + ".zip");
  assert.equal(
    createHash("sha256").update(zip).digest("hex"),
    JSON.parse(readFileSync(base + ".json", "utf8")).sha256,
  );
  const entries = unzipSync(zip);
  for (const { sources } of loadCatalog("."))
    for (const { path, hash } of sources) {
      const data = entries["taskflow-0.1.0/" + path]!;
      assert.equal(createHash("sha256").update(data).digest("hex"), hash, path);
      const target = resolve(cwd, path);
      assert(target.startsWith(cwd + sep));
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, data);
    }
  execFileSync(process.execPath, ["setup.ts"], { cwd });
  mkdirSync(tls);
  execFileSync(
    process.platform === "win32"
      ? "C:/Program Files/Git/usr/bin/openssl.exe"
      : "openssl",
    [
      "req",
      "-x509",
      "-newkey",
      "rsa:2048",
      "-nodes",
      "-days",
      "1",
      "-subj",
      "/CN=localhost",
      "-keyout",
      "privkey.pem",
      "-out",
      "fullchain.pem",
    ],
    { cwd: tls, stdio: "ignore" },
  );
  if (process.platform !== "win32") {
    // Only the disposable self-signed fixture is shared with the unprivileged container.
    execFileSync("chmod", ["644", join(tls, "privkey.pem")]);
  }
  started = true;
  compose(local, up);
  for (const service of ["web", "api"])
    assert.notEqual(
      compose(local, [
        "exec",
        "-T",
        service,
        ...(service === "api"
          ? ["node", "-p", "process.getuid()"]
          : ["id", "-u"]),
      ])
        .toString()
        .trim(),
      "0",
    );
  compose(local, ["run", "--rm", "seed"]);
  await taskFlowAccess(env.APP_ORIGIN);
  const saved = compose(local, sql);
  assert(saved.length > 0);
  compose(local, ["down"]);
  compose(local, ["up", "-d", "--wait"]);
  assert.deepEqual(compose(local, sql), saved);
  console.log("Seed and restart passed");
  console.log(
    compose(local, ["--profile", "test", "run", "--rm", "--build", "tests"])
      .toString()
      .slice(-300),
  );
  compose(local, ["--profile", "test", "down"]);
  env.APP_ORIGIN = "https://localhost:18449";
  compose(prod, up);
  const client = await request.newContext({
    baseURL: "https://127.0.0.1:18449",
    ignoreHTTPSErrors: true,
    extraHTTPHeaders: { Origin: env.APP_ORIGIN, "X-TaskFlow-Request": "1" },
  });
  try {
    assert.equal((await client.get("/")).status(), 200);
    assert.equal((await client.get("/api/v1/health/ready")).status(), 200);
    const login = { email: "operator@example.test", password: randomUUID() };
    assert.equal(
      (
        await client.post("/api/v1/auth/register", {
          data: { ...login, displayName: "Operator" },
        })
      ).status(),
      201,
    );
    const response = await client.post("/api/v1/auth/login", { data: login });
    assert.equal(response.status(), 200);
    assert.match(response.headers()["set-cookie"]!, /Secure/);
    const created = await client.post("/api/v1/projects", {
      data: { name: "Production smoke" },
    });
    assert.equal(created.status(), 201);
    assert.equal(
      (
        await client.post(created.headers().location + "/tasks", {
          data: { title: "Recovery probe" },
        })
      ).status(),
      201,
    );
    compose(prod, ["stop", "api"]);
    assert((await client.get("/api/v1/health/ready")).status() >= 500);
    compose(prod, ["up", "--wait", "-d", "api", "web"]);
    assert.equal((await client.get("/api/v1/health/ready")).status(), 200);
  } finally {
    await client.dispose();
  }
  const before = compose(prod, sql);
  assert.match(before.toString(), /Recovery probe/);
  const start = Date.now();
  const dump = compose(prod, [
    "exec",
    "-T",
    "db",
    "pg_dump",
    "-U",
    "postgres",
    "-d",
    "taskflow",
    "-Fc",
  ]);
  compose(restore, ["up", "-d", "--wait", "db"]);
  compose(
    restore,
    [
      "exec",
      "-T",
      "db",
      "pg_restore",
      "--exit-on-error",
      "--no-owner",
      "-U",
      "postgres",
      "-d",
      "taskflow",
    ],
    dump,
  );
  assert.deepEqual(compose(restore, sql), before);
  console.log(
    "HTTPS, write, readiness failure and recovery, fresh volume restore passed",
    Date.now() - start,
    "ms for dump and restore",
  );
} catch (error) {
  // Playwright call logs can contain the disposable session cookie.
  throw Error(String(error).split("\n")[0]);
} finally {
  if (started)
    for (const profile of [local, restore])
      compose(profile, [
        "--profile",
        "test",
        "down",
        "-v",
        "--remove-orphans",
        "--rmi",
        "local",
      ]);
  rmSync(root, { recursive: true, force: true });
}
