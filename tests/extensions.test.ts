import { afterEach, expect, test } from "vitest";
import { execFileSync } from "node:child_process";
import { buildSync } from "esbuild";
import {
  cpSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import {
  buildMinimalApiArchive,
  buildPythonApiArchive,
  buildRegistry,
  loadAddons,
} from "../apps/portal/src/extensions.ts";
import { buildTaskflowArchive } from "../apps/portal/src/archive.ts";

const temps: string[] = [];
function mkTemp(prefix: string) {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  temps.push(dir);
  return dir;
}

afterEach(() => {
  for (const dir of temps.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("minimal-api archive is deterministic and its integration tests pass", () => {
  const a = buildMinimalApiArchive(process.cwd());
  const b = buildMinimalApiArchive(process.cwd());
  expect(a.sha256).toBe(b.sha256);
  expect(Buffer.from(a.bytes).equals(Buffer.from(b.bytes))).toBe(true);

  const dir = mkTemp("atlas-min-api-");
  cpSync("templates/minimal-api", dir, { recursive: true });
  execFileSync(process.execPath, ["--test", "tests/api.test.ts"], {
    cwd: dir,
    stdio: "pipe",
  });
});

test("python-api archive is deterministic and its integration tests pass", () => {
  const a = buildPythonApiArchive(process.cwd());
  const b = buildPythonApiArchive(process.cwd());
  expect(a.sha256).toBe(b.sha256);
  expect(Buffer.from(a.bytes).equals(Buffer.from(b.bytes))).toBe(true);

  const dir = mkTemp("atlas-py-api-");
  cpSync("templates/python-api", dir, { recursive: true });
  const py = process.platform === "win32" ? "python" : "python3";
  execFileSync(py, ["-m", "unittest", "discover", "-s", "tests"], {
    cwd: dir,
    stdio: "pipe",
  });
});

test("all five add-ons load cleanly and their standalone tests pass", () => {
  const addons = loadAddons(process.cwd());
  expect(addons.map((a) => a.id)).toEqual([
    "audit-log",
    "email-mailpit",
    "password-reset",
    "s3-uploads",
    "structured-logging",
  ]);
  for (const addon of addons) {
    const testFiles = addon.files.filter((f) => f.endsWith(".test.ts"));
    for (const tf of testFiles) {
      execFileSync(process.execPath, ["--test", join("addons", addon.id, tf)], {
        stdio: "pipe",
      });
    }
  }
});

test("create-stackatlas CLI scaffolds, validates, adds add-ons and prints tailored guide", () => {
  const regDir = mkTemp("atlas-reg-");
  const tf = buildTaskflowArchive(process.cwd());
  const min = buildMinimalApiArchive(process.cwd());
  const pyApi = buildPythonApiArchive(process.cwd());
  const reg = buildRegistry(process.cwd());
  writeFileSync(join(regDir, "registry.json"), JSON.stringify(reg, null, 2));
  writeFileSync(join(regDir, "taskflow-0.1.0.zip"), tf.bytes);
  writeFileSync(join(regDir, "minimal-api-0.1.0.zip"), min.bytes);
  writeFileSync(join(regDir, "python-api-0.1.0.zip"), pyApi.bytes);

  const cli = resolve("packages/cli/dist/cli.js");
  if (!existsSync(cli)) {
    buildSync({
      entryPoints: ["packages/cli/src/cli.ts"],
      bundle: true,
      platform: "node",
      format: "esm",
      target: "node22",
      outfile: cli,
      banner: { js: "#!/usr/bin/env node" },
    });
  }
  const runCli = (...args: string[]) =>
    execFileSync(process.execPath, [cli, ...args], { encoding: "utf8" });

  const listed = runCli("list", "--registry", regDir);
  expect(listed).toContain("minimal-api");
  expect(listed).toContain("python-api");
  expect(listed).toContain("taskflow");
  expect(listed).toContain("structured-logging");

  // Scaffold minimal-api + doctor + add + guide
  const appDir = join(mkTemp("atlas-app-"), "my-api");
  const initOut = runCli(
    "init",
    appDir,
    "--stack",
    "minimal-api",
    "--registry",
    regDir,
    "--yes",
  );
  expect(initOut).toContain("SHA-256 verified");
  expect(existsSync(join(appDir, "ENHANCE.md"))).toBe(true);
  expect(runCli("doctor", "--dir", appDir)).toContain("0 missing");

  runCli("add", "structured-logging", "--dir", appDir, "--registry", regDir);
  expect(existsSync(join(appDir, "src/addons/logging/logger.ts"))).toBe(true);
  execFileSync(
    process.execPath,
    ["--test", join(appDir, "src/addons/logging/logger.test.ts")],
    { stdio: "pipe" },
  );

  // Incompatible add-on fails cleanly
  expect(() =>
    runCli("add", "password-reset", "--dir", appDir, "--registry", regDir),
  ).toThrow();

  const guide = runCli("guide", "--dir", appDir, "--registry", regDir);
  expect(guide).not.toContain("npx create-stackatlas add structured-logging");
  expect(guide).toContain("npx create-stackatlas add email-mailpit");

  // TaskFlow add-on dependency enforcement
  const tfDir = join(mkTemp("atlas-tf-"), "my-tf");
  runCli("init", tfDir, "--stack", "taskflow", "--registry", regDir, "--yes");
  expect(() =>
    runCli("add", "password-reset", "--dir", tfDir, "--registry", regDir),
  ).toThrow();
  runCli("add", "email-mailpit", "--dir", tfDir, "--registry", regDir);
  runCli("add", "password-reset", "--dir", tfDir, "--registry", regDir);
  const lock = JSON.parse(readFileSync(join(tfDir, "stackatlas.json"), "utf8"));
  expect(lock.addons.map((a: { id: string }) => a.id)).toEqual([
    "email-mailpit",
    "password-reset",
  ]);
});
