import ajv from "ajv";
import { parse } from "yaml";
import semver from "semver";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, lstatSync } from "node:fs";
import { join } from "node:path";
import { recipeSchema, sections } from "./schema.ts";

type Edge = { id: string; range: string };
type Recipe = {
  id: string;
  type: string;
  title: string;
  aliases: string[];
  tags: string[];
  summary: string;
  category: string;
  version: string;
  status: string;
  owner: string;
  license: string;
  provenance: string;
  files: string[];
  excerpts: { path: string }[];
  assets: { path: string }[];
  tests: string[];
  expected: string[];
  prerequisites: string[];
  useCases: string[];
  steps: string[];
  technologies: string[];
  supports: Record<string, string>;
  requires: Edge[];
  optional: Edge[];
  conflicts: Edge[];
  related: string[];
  alternatives: string[];
  usedBy: string[];
};
type Lock = {
  owners: Record<string, string>;
  versions: Record<string, string>;
  hashes: Record<string, string>;
};
const validate = new ajv.Ajv({ allErrors: true }).compile<Recipe>(recipeSchema);
const read = (path: string) => readFileSync(path, "utf8");
const sha = (source: string) =>
  createHash("sha256").update(source).digest("hex");
function requireThat(ok: unknown, message: string): asserts ok {
  if (!ok) throw new Error(message);
}

export function parseRecipe(markdown: string) {
  const match = /^---\n([\s\S]+?)\n---\n([\s\S]+)$/.exec(
    markdown.replaceAll("\r\n", "\n"),
  );
  requireThat(match, "missing YAML front matter");
  const meta: unknown = parse(match[1]!, { maxAliasCount: 0 });
  requireThat(validate(meta), JSON.stringify(validate.errors));
  requireThat(
    semver.valid(meta.version) === meta.version,
    "invalid component version",
  );
  const parts = match[2]!.trim().split(/^## (.+)$/m);
  requireThat(
    parts.length === 1 + sections.length * 2 && !parts[0],
    "unexpected article structure",
  );
  const body = sections.map((title, i) => {
    const text = parts[i * 2 + 2]!.trim();
    requireThat(
      parts[i * 2 + 1] === title &&
        text &&
        !/\b(TODO|TBD|FIXME)\b|\]\(/i.test(text),
      "missing or unsupported content in " + title,
    );
    const blocks = text.split(/\n\n+/).map((value) => {
      const code = /^~~~sh\n([^\n]+)\n~~~$/.exec(value);
      requireThat(code || !value.includes("~~~"), "invalid command block");
      return { command: Boolean(code), text: code ? code[1]! : value };
    });
    return { title, blocks };
  });
  return { meta, body };
}

export function checkGraph(recipes: Recipe[]) {
  const map = new Map(recipes.map((r) => [r.id, r]));
  requireThat(map.size === recipes.length, "duplicate component ID");
  const done = new Set<string>();
  const visit = (r: Recipe, chain: string[]) => {
    if (done.has(r.id)) return;
    const path = [...chain, r.id];
    requireThat(!chain.includes(r.id), "dependency cycle " + path.join(" -> "));
    for (const id of [...r.related, ...r.alternatives, ...r.usedBy]) {
      requireThat(
        map.has(id) || id === "taskflow",
        r.id + " unknown reference " + id,
      );
    }
    for (const edge of [...r.requires, ...r.optional, ...r.conflicts]) {
      const dep = map.get(edge.id);
      requireThat(
        dep &&
          semver.validRange(edge.range) &&
          semver.satisfies(dep.version, edge.range) !==
            r.conflicts.includes(edge),
        r.id + " incompatible dependency " + edge.id,
      );
      if (r.requires.includes(edge)) visit(dep, path);
    }
    done.add(r.id);
  };
  for (const r of recipes) visit(r, []);
}

// Scan the actual tree first. Metadata cannot cause an arbitrary path to be read.
export function inventory(root: string, dir = ""): string[] {
  requireThat(!lstatSync(root).isSymbolicLink(), "unsafe starter root");
  return readdirSync(join(root, dir), { withFileTypes: true })
    .flatMap((entry) => {
      if (
        [
          "node_modules",
          "dist",
          "coverage",
          ".git",
          "test-results",
          "playwright-report",
        ].includes(entry.name) ||
        (!dir && entry.name === ".env")
      )
        return [];
      const path = dir + entry.name;
      requireThat(
        !entry.isSymbolicLink() &&
          !/^(?:\.env(?!\.example$)|.*\.(?:pem|key)$)/i.test(entry.name),
        "unsafe source " + path,
      );
      if (entry.isDirectory()) {
        requireThat(
          path === ".github" || /^[a-zA-Z0-9_-]+$/.test(entry.name),
          "invalid directory " + path,
        );
        return inventory(root, path + "/");
      }
      requireThat(
        entry.isFile() &&
          /^(?:[a-zA-Z0-9_-][a-zA-Z0-9._-]*|\.env\.example|\.npmrc|\.gitignore|\.dockerignore)$/.test(
            entry.name,
          ),
        "invalid path " + path,
      );
      return [path];
    })
    .sort();
}

export function loadCatalog(root: string) {
  const base = join(root, "starters/taskflow");
  const content = join(root, "content/components");
  const lock: Lock = JSON.parse(read(join(root, "catalog/taskflow-m2.json")));
  const actual = inventory(base);
  const pending = new Set(actual);
  requireThat(
    new Set(actual.map((p) => p.toLowerCase())).size === actual.length,
    "case collision",
  );
  const recipes = readdirSync(content).map((id) => {
    try {
      const path = join(content, id, "index.md");
      requireThat(
        !lstatSync(join(content, id)).isSymbolicLink() &&
          lstatSync(path).isFile(),
        "unsafe recipe path",
      );
      const { meta, body } = parseRecipe(read(path));
      requireThat(meta.id === id, "folder mismatch");
      requireThat(
        meta.technologies.length === Object.keys(meta.supports).length &&
          meta.technologies.every(
            (t) =>
              t in meta.supports &&
              (t === "postgresql"
                ? lock.versions[t] === meta.supports[t]
                : semver.satisfies(lock.versions[t] ?? "", meta.supports[t]!)),
          ),
        "profile mismatch",
      );
      for (const { path } of [...meta.excerpts, ...meta.assets])
        requireThat(meta.files.includes(path), "stale reference " + path);
      const sources = meta.files.map((path) => {
        requireThat(
          pending.delete(path) && lock.owners[path] === id,
          "missing or conflicting ownership " + path,
        );
        const text = read(join(base, path));
        if (path === ".npmrc")
          requireThat(
            text.trim() === "engine-strict=true\nsave-exact=true",
            "unsupported npm settings",
          );
        const hash = sha(text);
        requireThat(lock.hashes[path] === hash, "source drift " + path);
        return { path, text, hash, size: Buffer.byteLength(text) };
      });
      return { meta, body, sources };
    } catch (error) {
      throw new Error(pathLabel(id) + String(error), { cause: error });
    }
  });
  checkGraph(recipes.map((r) => r.meta));
  const manifest = JSON.parse(read(join(base, "package.json")));
  const pinned = {
    ...manifest.engines,
    typescript: manifest.devDependencies.typescript,
  };
  for (const [tool, version] of Object.entries(pinned)) {
    requireThat(lock.versions[tool] === version, "toolchain mismatch " + tool);
  }
  requireThat(
    recipes.length &&
      !pending.size &&
      Object.keys(lock.owners).length === actual.length &&
      Object.keys(lock.hashes).length === actual.length,
    "inventory mismatch " + [...pending].join(", "),
  );
  return recipes;
}
function pathLabel(id: string) {
  return "content/components/" + id + "/index.md: ";
}
