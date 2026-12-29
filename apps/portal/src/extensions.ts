import { createHash } from "node:crypto";
import { readdirSync, readFileSync, lstatSync } from "node:fs";
import { join, resolve } from "node:path";
import { strToU8 } from "fflate";
import { stored } from "../../../packages/planner/index.ts";
import { getTaskflowArchive } from "./archive.ts";

const sha256 = (data: Uint8Array | string) =>
  createHash("sha256").update(data).digest("hex");

function walkFiles(dir: string, rel = ""): string[] {
  return readdirSync(join(dir, rel), { withFileTypes: true })
    .flatMap((entry) => {
      if (["node_modules", "dist", "data"].includes(entry.name)) return [];
      const next = rel ? rel + "/" + entry.name : entry.name;
      const full = join(dir, next);
      if (lstatSync(full).isSymbolicLink())
        throw new Error("Symlink not allowed: " + next);
      return entry.isDirectory() ? walkFiles(dir, next) : [next];
    })
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

export type AddonManifest = {
  id: string;
  title: string;
  version: string;
  category: string;
  status: string;
  license: string;
  summary: string;
  compatibleStacks: string[];
  requires: string[];
  env: { key: string; default: string; description: string }[];
  files: string[];
  integrationSteps: string[];
  verifyCommand: string;
  sources: { path: string; bytes: number; sha256: string; text: string }[];
};

export function loadAddons(
  repoRoot = resolve(process.cwd(), "../.."),
): AddonManifest[] {
  const base = join(repoRoot, "addons");
  const ids = readdirSync(base, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  return ids.map((id) => {
    const dir = join(base, id);
    const meta = JSON.parse(
      readFileSync(join(dir, "addon.json"), "utf8"),
    ) as Omit<AddonManifest, "sources">;
    const sources = meta.files.map((filePath) => {
      const text = readFileSync(join(dir, filePath), "utf8").replaceAll(
        "\r\n",
        "\n",
      );
      const bytes = strToU8(text);
      return {
        path: filePath,
        bytes: bytes.byteLength,
        sha256: sha256(bytes),
        text,
      };
    });
    return { ...meta, sources };
  });
}

let cachedMinimal: {
  bytes: Uint8Array;
  sha256: string;
  fileCount: number;
  files: { path: string; bytes: number; sha256: string }[];
} | null = null;

function buildTemplateArchive(
  stackId: string,
  versions: Record<string, string>,
  repoRoot = resolve(process.cwd(), "../.."),
) {
  const dir = join(repoRoot, "templates", stackId);
  const paths = walkFiles(dir).filter((p) => !p.includes("__pycache__"));
  const prefix = `${stackId}-0.1.0/`;
  const entries: Record<string, Uint8Array> = {};
  const files: { path: string; bytes: number; sha256: string }[] = [];
  for (const rel of paths) {
    const text = readFileSync(join(dir, rel), "utf8").replaceAll("\r\n", "\n");
    const data = strToU8(text);
    const hash = sha256(data);
    entries[prefix + rel] = data;
    files.push({ path: rel, bytes: data.byteLength, sha256: hash });
  }
  const provenance = {
    projectName: stackId,
    stack: stackId,
    version: "0.1.0",
    generator: 1,
    channel: "candidate",
    versions,
    components: [{ id: stackId, version: "0.1.0", license: "MIT" }],
    files,
  };
  const manifestBytes = strToU8(JSON.stringify(provenance, null, 2) + "\n");
  entries[prefix + "stackatlas.json"] = manifestBytes;
  const bytes = stored(entries);
  return {
    bytes,
    sha256: sha256(bytes),
    fileCount: files.length + 1,
    files: [
      ...files,
      {
        path: "stackatlas.json",
        bytes: manifestBytes.byteLength,
        sha256: sha256(manifestBytes),
      },
    ],
  };
}

export function buildMinimalApiArchive(
  repoRoot = resolve(process.cwd(), "../.."),
) {
  return buildTemplateArchive("minimal-api", { node: "24.12.0" }, repoRoot);
}

export function getMinimalApiArchive() {
  if (!cachedMinimal) cachedMinimal = buildMinimalApiArchive();
  return cachedMinimal;
}

let cachedPython: ReturnType<typeof buildTemplateArchive> | null = null;

export function buildPythonApiArchive(
  repoRoot = resolve(process.cwd(), "../.."),
) {
  return buildTemplateArchive("python-api", { python: "3.12+" }, repoRoot);
}

export function getPythonApiArchive() {
  if (!cachedPython) cachedPython = buildPythonApiArchive();
  return cachedPython;
}

export function buildRegistry(repoRoot = resolve(process.cwd(), "../..")) {
  const taskflow = getTaskflowArchive(repoRoot);
  const minimal = buildMinimalApiArchive(repoRoot);
  const pythonApi = buildPythonApiArchive(repoRoot);
  const addons = loadAddons(repoRoot);
  return {
    schemaVersion: 1,
    release: "0.1.0",
    status: "experimental",
    license: "MIT",
    stacks: [
      {
        id: "taskflow",
        title: "TaskFlow (Full-Stack Modular Monolith)",
        architecture: "modular-monolith",
        technologies: [
          "react",
          "typescript",
          "tailwind",
          "express",
          "postgresql",
          "docker",
        ],
        summary:
          "Shared project and task manager with auth, RBAC, PostgreSQL migrations, Docker Compose, Vitest and Playwright.",
        requiresDocker: true,
        requiresDatabase: true,
        file: taskflow.manifest.file,
        bytes: taskflow.manifest.bytes,
        sha256: taskflow.manifest.sha256,
        fileCount: taskflow.manifest.fileCount,
        setupCommands: [
          "npm ci",
          "npm run setup",
          "docker compose up -d --wait db",
          "npm run db:migrate",
          "npm run db:seed",
          "npm run dev",
        ],
        testCommand: "npm test",
        guidePath: "/r/0.1.0/starters/taskflow/",
      },
      {
        id: "minimal-api",
        title: "Minimal API (Zero-Docker Node 24 Service)",
        architecture: "minimal-service",
        technologies: ["nodejs", "typescript", "sqlite"],
        summary:
          "Zero-dependency REST API using Node 24 built-ins (node:http, node:sqlite, node:test) with structured logging and graceful shutdown.",
        requiresDocker: false,
        requiresDatabase: false,
        file: "minimal-api-0.1.0.zip",
        bytes: minimal.bytes.byteLength,
        sha256: minimal.sha256,
        fileCount: minimal.fileCount,
        setupCommands: ["npm test", "npm run dev"],
        testCommand: "npm test",
        guidePath: "/r/0.1.0/cli/",
      },
      {
        id: "python-api",
        title: "Python API (Zero-Dependency Stdlib Service)",
        architecture: "minimal-service",
        technologies: ["python", "sqlite"],
        summary:
          "Zero-pip-install REST API using Python 3 stdlib (http.server, sqlite3, unittest) matching the minimal-api contract with JSON logging.",
        requiresDocker: false,
        requiresDatabase: false,
        file: "python-api-0.1.0.zip",
        bytes: pythonApi.bytes.byteLength,
        sha256: pythonApi.sha256,
        fileCount: pythonApi.fileCount,
        setupCommands: [
          "python3 -m unittest discover -s tests",
          "python3 app.py",
        ],
        testCommand: "python3 -m unittest discover -s tests",
        guidePath: "/r/0.1.0/cli/",
      },
    ],
    addons,
    tools: [
      {
        id: "architecture-picker",
        title: "Architecture Decision Picker",
        path: "/r/0.1.0/tools/architecture/",
      },
      {
        id: "launch-runbooks",
        title: "Pre-Launch Checklist & Incident Runbooks",
        path: "/r/0.1.0/tools/launch/",
      },
      {
        id: "capacity-calculator",
        title: "Capacity & DB Pool Calculator",
        path: "/r/0.1.0/tools/capacity/",
      },
      {
        id: "failure-lab",
        title: "Failure-Mode Lab Guides",
        path: "/r/0.1.0/tools/failures/",
      },
      {
        id: "taskflow-demo",
        title: "TaskFlow Interactive Demo (Zero-DB)",
        path: "/r/0.1.0/starters/taskflow/demo/",
      },
    ],
  };
}
