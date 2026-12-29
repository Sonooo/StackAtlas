import { afterEach, expect, test } from "vitest";
import { join } from "node:path";
import { tmpdir } from "node:os";
import {
  cpSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import {
  loadCatalog,
  checkGraph,
  parseRecipe,
} from "../packages/contracts/catalog.ts";
const article = "content/components/workspace/index.md";
const raw = readFileSync(article, "utf8");
const { meta } = parseRecipe(raw);
const dirs: string[] = [];
function fixture() {
  const root = mkdtempSync(join(tmpdir(), "atlas-contract-"));
  dirs.push(root);
  for (const p of [
    "catalog/taskflow-m2.json",
    "content/components",
    ...Object.keys(
      JSON.parse(readFileSync("catalog/taskflow-m2.json", "utf8")).owners,
    ).map((f) => "starters/taskflow/" + f),
  ])
    cpSync(p, join(root, p), { recursive: true });
  return root;
}
afterEach(() => {
  for (const root of dirs.splice(0))
    rmSync(root, { recursive: true, force: true });
});

test("loads the owned source set and ordered commands", () => {
  const r = loadCatalog(process.cwd()).find((r) => r.meta.id === "workspace");
  expect(r!.sources.map((s) => s.path)).toEqual(meta.files);
  expect(
    r!.body.flatMap((s) =>
      s.blocks.filter((b) => b.command).map((b) => b.text),
    ),
  ).toEqual(["npm ci", "npm run build", "npm test"]);
});

test.each([
  ["license: MIT", "license: unknown"],
  ["type: component", "type: component\nunsafe: yes"],
  ["## Integration", "## TBD"],
  ["status: experimental", "status: verified"],
  ["version: 0.1.0", "version: latest"],
  ["node: 24.12.0", "node: 20.0.0"],
  ["path: package.json", "path: missing"],
  ["  - .npmrc", "  - ../.npmrc"],
  ["tests: [strict-build, stack-smoke]", "tests: [shell]"],
])("blocks invalid %s and names the recipe", (before, after) => {
  const root = fixture();
  writeFileSync(join(root, article), raw.replace(before, after));
  expect(() => loadCatalog(root)).toThrow(/workspace\/index.md/);
});
test.each([
  ["package.json", "source drift"],
  ["orphan.ts", "inventory mismatch"],
  [".env.local", "unsafe source"],
])("rejects drift or unowned source %s", (file, reason) => {
  const root = fixture();
  writeFileSync(join(root, "starters/taskflow", file), "unexpected");
  expect(() => loadCatalog(root)).toThrow(reason);
});
test("rejects conflicting owners", () => {
  const root = fixture();
  const path = join(root, "catalog/taskflow-m2.json");
  writeFileSync(
    path,
    readFileSync(path, "utf8").replace(
      '"LICENSE": "workspace"',
      '"LICENSE": "other"',
    ),
  );
  expect(() => loadCatalog(root)).toThrow("ownership LICENSE");
});
test("checks ID uniqueness, references, compatibility and cycles", () => {
  const other = {
    ...meta,
    id: "second",
    requires: [{ id: meta.id, range: "^0.1.0" }],
  };
  checkGraph([other, meta]);
  expect(() => checkGraph([meta, meta])).toThrow("duplicate");
  expect(() => checkGraph([other])).toThrow("incompatible");
  expect(() =>
    checkGraph([meta, { ...other, conflicts: other.requires, requires: [] }]),
  ).toThrow("incompatible");
  expect(() =>
    checkGraph([{ ...meta, requires: [{ id: "second", range: "*" }] }, other]),
  ).toThrow("cycle");
  expect(() => checkGraph([{ ...meta, related: ["missing"] }])).toThrow(
    "reference",
  );
});
