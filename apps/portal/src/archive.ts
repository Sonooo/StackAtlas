import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { zipSync, type Zippable } from "fflate";
import { loadCatalog } from "@stackatlas/contracts";

export const ARCHIVE_NAME = "taskflow-0.1.0.zip";
export const ARCHIVE_PREFIX = "taskflow-0.1.0/";
const DOS_EPOCH = new Date(1980, 0, 1, 0, 0, 0);
const FILE_MODE = (0o100644 << 16) >>> 0;

const sha256 = (data: Uint8Array | string) =>
  createHash("sha256").update(data).digest("hex");

export type ArchiveManifest = {
  id: string;
  version: string;
  status: string;
  license: string;
  file: string;
  bytes: number;
  sha256: string;
  fileCount: number;
  files: { path: string; bytes: number; sha256: string }[];
};

export type BuiltArchive = {
  bytes: Uint8Array;
  manifest: ArchiveManifest;
};

let cached: BuiltArchive | null = null;

export function buildTaskflowArchive(
  repoRoot = resolve(process.cwd(), "../.."),
): BuiltArchive {
  const recipes = loadCatalog(repoRoot);
  const files = recipes
    .flatMap((recipe) => recipe.sources)
    .sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));

  const seen = new Set<string>();
  const entries: Zippable = {};
  const manifestFiles: ArchiveManifest["files"] = [];

  for (const file of files) {
    if (seen.has(file.path)) {
      throw new Error("Duplicate archive path: " + file.path);
    }
    seen.add(file.path);
    const data = Buffer.from(file.text, "utf8");
    entries[ARCHIVE_PREFIX + file.path] = [
      data,
      { level: 6, mtime: DOS_EPOCH, os: 3, attrs: FILE_MODE },
    ];
    manifestFiles.push({
      path: file.path,
      bytes: data.byteLength,
      sha256: file.hash,
    });
  }

  const bytes = zipSync(entries, { level: 6, mtime: DOS_EPOCH });
  return {
    bytes,
    manifest: {
      id: "taskflow",
      version: "0.1.0",
      status: "experimental",
      license: "MIT",
      file: ARCHIVE_NAME,
      bytes: bytes.byteLength,
      sha256: sha256(bytes),
      fileCount: manifestFiles.length,
      files: manifestFiles,
    },
  };
}

export function getTaskflowArchive(): BuiltArchive {
  if (!cached) cached = buildTaskflowArchive();
  return cached;
}
