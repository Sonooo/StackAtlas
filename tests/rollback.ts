import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { resolve } from "node:path";
import { servePortal } from "./site.ts";
import { probe, archive, consecutive } from "../packages/release/probe.ts";
const previous = process.argv[2];
assert(previous, "Supply previous dist directory and trusted previous SHA-256");
const oldDigest = process.argv[3]!;
const current = resolve("apps/portal/dist");
const digest = createHash("sha256")
  .update(readFileSync(current + archive))
  .digest("hex");
assert.notEqual(oldDigest, digest, "Use a distinct previous release");
const edge = await servePortal(resolve(previous));
try {
  assert(
    await probe(edge.origin, oldDigest),
    "Previous release failed preflight",
  );
  edge.pointTo(current);
  assert(await probe(edge.origin, digest), "Candidate failed preflight");
  // Inject a stale checksum at the monitor. Never damage the immutable releases.
  let failures = 0;
  for (let i = 0; i < 3; i++)
    failures = consecutive(failures, await probe(edge.origin, oldDigest));
  assert.equal(failures, 3);
  const start = performance.now();
  edge.pointTo(previous);
  assert.equal(consecutive(failures, await probe(edge.origin, oldDigest)), 0);
  const elapsedMs = performance.now() - start;
  assert(elapsedMs < 1800000);
  console.log({ oldDigest, digest, elapsedMs });
} finally {
  edge.close();
}
