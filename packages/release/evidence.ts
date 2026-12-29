import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  readdirSync,
  lstatSync,
  mkdtempSync,
  rmSync,
  copyFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { resolve, dirname } from "node:path";
import assert from "node:assert/strict";
import { loadCatalog } from "../contracts/catalog.ts";
const sha = (file: string) =>
  createHash("sha256").update(readFileSync(file)).digest("hex");
const output = "dist/release";
mkdirSync(output, { recursive: true });
const git = (...args: string[]) =>
  execFileSync("git", args, { encoding: "utf8" }).trim();
const source = git(
  "ls-files",
  "--cached",
  "--others",
  "--exclude-standard",
  "-z",
)
  .split("\0")
  .filter(Boolean)
  .sort();
const inputs = createHash("sha256");
for (const file of source) {
  assert(lstatSync(file).isFile(), "Unexpected source type");
  inputs.update(file + "\0" + sha(file) + "\n");
}
const locks = [
  "package-lock.json",
  "starters/taskflow/package-lock.json",
  "catalog/taskflow-m2.json",
];
const scanner =
  "aquasec/trivy@sha256:6c905f47039ccead7e05e9c452b9a880e02d5a410d7eb6b70fa71fd9f7f54a36";
const stage = mkdtempSync(resolve(tmpdir(), "atlas-evidence-"));
const sboms: Record<string, string> = {};
try {
  for (const file of source) {
    const target = resolve(stage, file);
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(file, target);
  }
  // Use only Git-visible inputs. Never mount .env, the Git database or the Docker socket.
  execFileSync(
    "docker",
    [
      "run",
      "--rm",
      "-v",
      stage + ":/source:ro",
      scanner,
      "fs",
      "--scanners",
      "secret",
      "--exit-code",
      "1",
      "--quiet",
      "/source",
    ],
    { stdio: ["ignore", "ignore", "inherit"] },
  );
  for (const [name, cwd] of [
    ["portal", "."],
    ["taskflow", "starters/taskflow"],
  ] as const) {
    const data = execFileSync(
      "docker",
      [
        "run",
        "--rm",
        "-v",
        resolve(stage, cwd) + ":/source:ro",
        scanner,
        "fs",
        "--offline-scan",
        "--include-dev-deps",
        "--format",
        "spdx-json",
        ...(name === "portal" ? ["--skip-dirs", "/source/starters"] : []),
        "/source",
      ],
      { maxBuffer: 12e6 },
    );
    const bom = JSON.parse(data.toString());
    assert(bom.spdxVersion && bom.packages.length > 1);
    const file = name + ".spdx.json";
    writeFileSync(output + "/" + file, data);
    sboms[file] = sha(output + "/" + file);
    for (const [path, p] of Object.entries(
      JSON.parse(readFileSync(resolve(cwd, "package-lock.json"), "utf8"))
        .packages,
    ) as [string, { link?: boolean; license?: string }][]) {
      if (path.includes("node_modules/") && !p.link)
        assert(
          p.license && !/NOASSERTION|UNLICENSED/i.test(p.license),
          "Check license " + path,
        );
    }
  }
} finally {
  rmSync(stage, { recursive: true, force: true });
}
const root = "apps/portal/dist/";
const inventory = readdirSync(root, { recursive: true, encoding: "utf8" })
  .map((p) => p.replaceAll("\\", "/"))
  .filter((p) => lstatSync(root + p).isFile())
  .sort()
  .map((path) => ({ path, sha256: sha(root + path) }));
const downloads = inventory.filter((i) => i.path.endsWith(".zip"));
assert(downloads.length >= 2, "Expected at least 2 archive downloads");
writeFileSync(
  output + "/SHA256SUMS",
  inventory.map((f) => f.sha256 + "  " + f.path + "\n").join(""),
);
const components = loadCatalog(".");
const starter = JSON.parse(
  readFileSync(root + "r/0.1.0/downloads/taskflow-0.1.0.json", "utf8"),
);
assert.equal(starter.sha256, sha(root + "r/0.1.0/downloads/" + starter.file));
const hashes = new Map(
  starter.files.map((f: { path: string; sha256: string }) => [
    f.path,
    f.sha256,
  ]),
);
for (const component of components)
  for (const file of component.sources)
    assert.equal(
      hashes.get(file.path),
      file.hash,
      "Rebuild stale source " + file.path,
    );
const manifest = {
  revision: git("rev-parse", "HEAD"),
  dirty: Boolean(git("status", "--porcelain")),
  sourceSha256: inputs.digest("hex"),
  run: process.env.GITHUB_RUN_ID ?? "local",
  node: process.version,
  inputs: Object.fromEntries(locks.map((f) => [f, sha(f)])),
  sboms,
  inventory: sha(output + "/SHA256SUMS"),
  downloads,
  verified: components.filter((r) => r.meta.status === "verified").length,
  required: components.length,
  disposition: "HOLD",
};
writeFileSync(
  output + "/candidate.json",
  JSON.stringify(manifest, null, 2) + "\n",
);
console.log(manifest);
