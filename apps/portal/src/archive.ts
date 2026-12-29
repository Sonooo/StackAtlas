import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { readFileSync } from "node:fs";
import {
  assemble,
  resolvePlan,
  type Profile,
} from "../../../packages/planner/index.ts";
import { loadCatalog } from "@stackatlas/contracts";

export const ARCHIVE_NAME = "taskflow-0.1.0.zip";
export const ARCHIVE_PREFIX = "taskflow-0.1.0/";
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
  const profile = taskflowProfile(repoRoot);
  const { bytes, manifest, inputs } = assemble(
    profile,
    "taskflow",
    sha256,
    "candidate",
  );
  const manifestFiles = [
    ...inputs,
    {
      path: "stackatlas.json",
      bytes: manifest.length,
      sha256: sha256(manifest),
    },
  ];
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

export function getTaskflowArchive(
  repoRoot = resolve(process.cwd(), "../.."),
): BuiltArchive {
  if (!cached || repoRoot !== resolve(process.cwd(), "../..")) {
    const built = buildTaskflowArchive(repoRoot);
    if (repoRoot === resolve(process.cwd(), "../..")) cached = built;
    return built;
  }
  return cached;
}
export function taskflowProfile(
  root = resolve(process.cwd(), "../.."),
): Profile {
  const recipes = loadCatalog(root);
  const versions = JSON.parse(
    readFileSync(resolve(root, "catalog/taskflow-m2.json"), "utf8"),
  ).versions;
  const components = recipes.map(
    ({
      meta: {
        id,
        status,
        supports,
        version,
        license,
        files,
        requires,
        optional,
        conflicts,
      },
    }) => ({
      id,
      status,
      supports,
      version,
      license,
      files,
      requires,
      optional,
      conflicts,
    }),
  );
  return {
    roots: components.map((c) => c.id),
    versions,
    components,
    sources: recipes.flatMap((r) => r.sources),
  };
}
export function review() {
  const profile = taskflowProfile();
  return {
    plan: resolvePlan(profile, "candidate"),
    profile: {
      ...profile,
      sources: profile.sources.map((s) => ({ ...s, text: "" })),
    },
  };
}
