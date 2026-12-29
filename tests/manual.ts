import { loadCatalog } from "../packages/contracts/catalog.ts";
import {
  mkdtempSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { randomUUID, createHash } from "node:crypto";
import { join, dirname } from "node:path";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";

const site = "apps/portal/dist/r/0.1.0/";
const root = mkdtempSync(join(tmpdir(), "TaskFlow manual "));
const book = readFileSync(site + "starters/taskflow/index.html", "utf8");
const items = loadCatalog(".");
const complete = new Set<string>();
const project = "manual" + randomUUID().slice(0, 10);
const npm = (...args: string[]) =>
  execFileSync(process.execPath, [process.env.npm_execpath!, ...args], {
    stdio: "inherit",
    cwd: root,
  });
const compose = (...args: string[]) =>
  execFileSync("docker", ["compose", "-p", project, ...args], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, DB_PORT: "0" },
  });
let started = false;
try {
  for (let step = 1; step <= 5; step++) {
    const section = book
      .split('id="step-' + step + '"')[1]!
      .split("</section>")[0]!;
    for (const [, id] of section.matchAll(
      /href="\/r\/0.1.0\/components\/([a-z-]+)\/"/g,
    )) {
      const recipe = items.find((r) => r.meta.id === id)!;
      for (const dep of recipe.meta.requires)
        assert(complete.has(dep.id), "Missing prerequisite " + dep.id);
      const article = readFileSync(
        site + "components/" + id + "/index.html",
        "utf8",
      );
      for (const s of recipe.sources) {
        const file = join(root, s.path);
        assert(article.includes('data-source="' + s.path + '"'));
        assert(article.includes("/downloads/" + s.hash + ".txt"));
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(
          file,
          readFileSync(site + "downloads/" + s.hash + ".txt"),
          { flag: "wx" },
        );
      }
      complete.add(recipe.meta.id);
    }
    for (const r of items.filter((r) => complete.has(r.meta.id)))
      for (const f of r.sources)
        assert.equal(
          createHash("sha256")
            .update(readFileSync(join(root, f.path)))
            .digest("hex"),
          f.hash,
          f.path,
        );
    console.log("Checkpoint", step, complete.size, "recipes matched");
    if (step === 1) {
      npm("ci", "--prefer-offline", "--no-audit", "--no-fund");
      npm("run", "setup");
      started = true;
      compose("up", "-d", "--wait", "db");
      const port = compose("port", "db", "5432").trim().split(":").pop()!;
      for (const task of ["db:migrate", "db:seed"])
        execFileSync(
          process.execPath,
          [process.env.npm_execpath!, "run", task],
          {
            cwd: root,
            env: { ...process.env, DB_PORT: port },
            stdio: "inherit",
          },
        );
    } else if (step === 2) npm("run", "test:auth");
    else if (step === 3) npm("run", "test:api");
    else if (step === 4) npm("run", "test:web");
    else {
      assert.equal(complete.size, 28);
      npm("run", "build");
      npm("run", "test:integration");
      npm("run", "test:web");
    }
  }
} finally {
  if (started) compose("down", "-v");
  rmSync(root, { force: true, recursive: true, maxRetries: 4 });
}
