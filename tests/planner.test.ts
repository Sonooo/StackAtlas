import { test, expect } from "vitest";
import {
  assemble,
  resolvePlan,
  checkName,
  type Profile,
} from "../packages/planner/index.ts";
import { taskflowProfile } from "../apps/portal/src/archive.ts";
import { createHash } from "node:crypto";
import { unzipSync } from "fflate";
const sha = (a: Uint8Array) => createHash("sha256").update(a).digest("hex");
const base = taskflowProfile(".");
const build = (p: Profile, name = "taskflow") =>
  assemble(p, name, sha, "candidate");
test("requires approval for release, permits explicit experimental rehearsal only", () => {
  expect(() => assemble(base, "taskflow", sha)).toThrow("experimental");
  const p = structuredClone(base);
  p.components[0]!.status = "withdrawn";
  expect(() => build(p)).toThrow("withdrawn");
  p.components.forEach((c) => (c.status = "verified"));
  expect(resolvePlan(p)).toHaveLength(28);
});
test("orders required dependencies and only selected options, validates both conflict directions", () => {
  const example = base.components.find((c) => c.id === "workspace")!;
  const edge = { id: "second", range: "^0.1.0" };
  const a = { ...example, id: "alpha", files: ["a"], optional: [edge] };
  const b = {
    ...example,
    id: "second",
    files: ["b"],
    requires: [{ id: "alpha", range: "*" }],
  };
  const p = { ...base, roots: ["alpha"], components: [b, a] };
  const plan = () => resolvePlan(p, "candidate").map((c) => c.id);
  expect(plan()).toEqual(["alpha"]);
  p.roots.push("second");
  expect(plan).toThrow("Cycle");
  b.requires = [];
  expect(plan()).toEqual(["second", "alpha"]);
  b.conflicts = [{ id: "alpha", range: "*" }];
  expect(plan).toThrow("conflicts");
  b.conflicts = [];
  a.conflicts = [edge];
  expect(plan).toThrow("conflicts");
  a.conflicts = [];
  edge.range = "4";
  expect(plan).toThrow(/alpha.*second.*4.*0.1.0/);
  p.roots = ["missing"];
  expect(plan).toThrow("missing");
  p.roots = [];
  expect(plan).toThrow("Empty");
});
test("prevents platform mismatch, source drift, missing files and path collisions", () => {
  const p = structuredClone(base);
  p.versions.express = "4.0.0";
  expect(() => build(p)).toThrow(/express.*5.3.0.*4.0.0/);
  p.versions.express = "5.3.0";
  const file = p.sources[0]!;
  file.text = "changed";
  expect(() => build(p)).toThrow(file.path);
  p.sources.shift();
  expect(() => build(p)).toThrow("count");
  for (const path of [
    "LICENSE",
    "license",
    "/root",
    "../bad",
    "foo\\a",
    "file.",
    "C:",
    "nul.txt",
    "stackatlas.json",
    "{{name}}",
    ".env",
  ]) {
    p.components[0]!.files.push(path);
    expect(() => build(p)).toThrow(/path/);
    p.components[0]!.files.pop();
  }
  for (const name of [
    "con",
    "prn",
    "com1",
    "x-",
    "abc-",
    "Zed",
    "../name",
    "x".repeat(41),
  ])
    expect(() => checkName(name)).toThrow();
});
test("named variants preserve every source byte and normalize the ZIP header", () => {
  const first = build(base, "board");
  const second = build(
    { ...base, sources: [...base.sources].reverse() },
    "board",
  );
  expect(sha(first.bytes)).toBe(sha(second.bytes));
  const files = unzipSync(first.bytes);
  for (const s of base.sources)
    expect(sha(files["board-0.1.0/" + s.path]!)).toBe(s.hash);
  expect(first.bytes.slice(8, 14)).toEqual(new Uint8Array([0, 0, 0, 0, 33, 0]));
  expect(first.bytes.length).toBeLessThan(20 * 1024 * 1024);
});
