import satisfies from "semver/functions/satisfies.js";
import { zipSync, strToU8, type Zippable } from "fflate";

type Edge = { id: string; range: string };
export type Source = { path: string; hash: string; size: number; text: string };
export type Component = {
  id: string;
  version: string;
  status: string;
  license: string;
  supports: Record<string, string>;
  requires: Edge[];
  optional: Edge[];
  conflicts: Edge[];
  files: string[];
};
export type Profile = {
  roots: string[];
  versions: Record<string, string>;
  components: Component[];
  sources: Source[];
};
const reserved = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)/i;
export function checkName(name: string) {
  if (
    !/^[a-z][a-z0-9-]{2,39}$/.test(name) ||
    name.endsWith("-") ||
    reserved.test(name)
  )
    throw Error(
      "Use 3–40 lowercase letters, numbers or hyphens. Start with a letter. Avoid device names and trailing hyphens.",
    );
}
export function resolvePlan(
  profile: Profile,
  channel: "release" | "candidate" = "release",
) {
  const { components, versions, roots } = profile;
  const byId = new Map(components.map((c) => [c.id, c]));
  if (!roots.length || byId.size !== components.length)
    throw Error("Empty profile or duplicate ID");
  const selected = new Map<string, Component>();
  const dependencies = new Map<string, string[]>();
  function visit(id: string, chain: string[], range: string) {
    const node = byId.get(id);
    const path = [...chain, id].join(" → ");
    if (!node || !satisfies(node.version, range))
      throw Error(
        path + " requires " + range + ", found " + (node?.version ?? "missing"),
      );
    if (chain.includes(id)) throw Error("Cycle " + path);
    if (selected.has(id)) return;
    if (
      node.status !== "verified" &&
      !(channel === "candidate" && node.status === "experimental")
    )
      throw Error(path + " is " + node.status);
    for (const [tool, needed] of Object.entries(node.supports)) {
      const actual = versions[tool];
      if (!actual || !(actual === needed || satisfies(actual, needed)))
        throw Error(
          path + " requires " + tool + " " + needed + ", found " + actual,
        );
    }
    const edges = [
      ...node.requires,
      ...node.optional.filter((e) => roots.includes(e.id)),
    ];
    for (const e of edges) visit(e.id, [...chain, id], e.range);
    dependencies.set(
      id,
      edges.map((e) => e.id),
    );
    selected.set(id, node);
  }
  for (const id of roots) visit(id, [], "*");
  const pending = new Set(selected.keys());
  const ordered: Component[] = [];
  const seen = new Set<string>(["stackatlas.json"]);
  while (pending.size) {
    const id = [...pending]
      .sort()
      .find((id) => dependencies.get(id)!.every((dep) => !pending.has(dep)))!;
    pending.delete(id);
    const c = selected.get(id)!;
    for (const e of c.conflicts) {
      const target = selected.get(e.id);
      if (target && satisfies(target.version, e.range))
        throw Error(
          id +
            " conflicts with " +
            e.id +
            " " +
            e.range +
            ", found " +
            target.version,
        );
    }
    for (const path of c.files) {
      const key = path.toLowerCase();
      if (
        seen.has(key) ||
        path
          .split("/")
          .some(
            (p) =>
              !/^([a-zA-Z0-9_-][a-zA-Z0-9_.-]*|\.env\.example|\.npmrc|\.github|\.gitignore|\.dockerignore)$/.test(
                p,
              ) ||
              reserved.test(p) ||
              p.endsWith("."),
          )
      )
        throw Error("Unsafe or duplicate path " + path);
      seen.add(key);
    }
    ordered.push(c);
  }
  return ordered;
}
export const compare = (a: { path: string }, b: { path: string }) =>
  a.path < b.path ? -1 : a.path > b.path ? 1 : 0;
export function stored(entries: Record<string, Uint8Array>) {
  const files: Zippable = {};
  for (const key of Object.keys(entries).sort())
    files[key] = [
      entries[key]!,
      {
        level: 0,
        mtime: new Date(1980, 0, 1),
        os: 3,
        attrs: (0o100644 << 16) >>> 0,
      },
    ];
  return zipSync(files, { level: 0 });
}
export function assemble(
  profile: Profile,
  name: string,
  digest: (bytes: Uint8Array, path: string) => string,
  channel: "release" | "candidate" = "release",
) {
  checkName(name);
  const plan = resolvePlan(profile, channel);
  const files = plan.flatMap((c) => c.files).sort();
  const sources = [...profile.sources].sort(compare);
  if (files.length !== sources.length) throw Error("Source count mismatch");
  const prefix = name + "-0.1.0/";
  const entries: Record<string, Uint8Array> = {};
  const inputs = sources.map(({ path, text, size, hash }, i) => {
    const bytes = strToU8(text);
    if (
      path !== files[i] ||
      bytes.length !== size ||
      text.includes("\r") ||
      digest(bytes, path) !== hash
    )
      throw Error("Invalid source " + path);
    entries[prefix + path] = bytes;
    return { path, bytes: size, sha256: hash };
  });
  const provenance = {
    projectName: name,
    version: "0.1.0",
    generator: 1,
    channel,
    versions: profile.versions,
    components: plan.map(({ id, version, license }) => ({
      id,
      version,
      license,
    })),
    files: inputs,
  };
  const manifest = strToU8(JSON.stringify(provenance, null, 2) + "\n");
  entries[prefix + "stackatlas.json"] = manifest;
  return { bytes: stored(entries), manifest, inputs };
}
