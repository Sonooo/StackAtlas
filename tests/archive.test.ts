import { createHash } from "node:crypto";
import { unzipSync } from "fflate";
import { expect, test } from "vitest";
import { loadCatalog } from "../packages/contracts/catalog.ts";
import {
  ARCHIVE_NAME,
  ARCHIVE_PREFIX,
  buildTaskflowArchive,
} from "../apps/portal/src/archive.ts";

const sha256 = (data: Uint8Array | string) =>
  createHash("sha256").update(data).digest("hex");

test("produces identical deterministic ZIP bytes across repeated runs", () => {
  const first = buildTaskflowArchive(process.cwd());
  const second = buildTaskflowArchive(process.cwd());
  expect(first.manifest.file).toBe(ARCHIVE_NAME);
  expect(first.manifest.sha256).toBe(second.manifest.sha256);
  expect(Buffer.from(first.bytes).equals(Buffer.from(second.bytes))).toBe(true);
});

test("packages locked starter files with matching hashes", () => {
  const built = buildTaskflowArchive(process.cwd());
  const expectedFiles = loadCatalog(process.cwd())
    .flatMap((recipe) => recipe.sources)
    .sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));

  const unzipped = unzipSync(built.bytes);
  const paths = Object.keys(unzipped).sort((a, b) =>
    a < b ? -1 : a > b ? 1 : 0,
  );
  expect(paths).toEqual(
    [
      ...expectedFiles.map((f) => ARCHIVE_PREFIX + f.path),
      ARCHIVE_PREFIX + "stackatlas.json",
    ].sort(),
  );
  expect(built.manifest.fileCount).toBe(expectedFiles.length + 1);
  expect(built.manifest.license).toBe("MIT");

  const provenance = JSON.parse(
    new TextDecoder().decode(unzipped[ARCHIVE_PREFIX + "stackatlas.json"]),
  );
  expect(provenance.files).toEqual(built.manifest.files.slice(0, -1));
  expect(provenance.projectName).toBe("taskflow");
  for (const file of expectedFiles) {
    const content = unzipped[ARCHIVE_PREFIX + file.path]!;
    expect(sha256(content), file.path).toBe(file.hash);
    expect(file.path).not.toMatch(
      /(^|\/)(\.env|node_modules|dist|\.git)(\/|$)/,
    );
  }
});
