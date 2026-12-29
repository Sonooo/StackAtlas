import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { posix as path } from "node:path";
import { strToU8 } from "fflate";
import * as pagefind from "pagefind";
import { loadCatalog } from "../contracts/catalog.ts";
import { stored } from "../planner/index.ts";

const root = "apps/portal/dist/";
const scope = "r/0.1.0/";
const out = root + scope + "downloads/";
const manual = scope + "offline/index.html";
const sha = (data: Uint8Array) =>
  createHash("sha256").update(data).digest("hex");
const catalog = loadCatalog(".");
const { index } = await pagefind.createIndex();
if (!index) throw Error("No Pagefind index");
function check({ errors }: { errors: string[] }) {
  if (errors.length) throw Error(errors.join("\n"));
}
try {
  for (const { meta: m, body } of catalog) {
    check(
      await index.addCustomRecord({
        url: "/" + scope + "components/" + m.id + "/",
        language: "en",
        meta: { id: m.id, title: m.title },
        content: [
          m.id,
          m.title,
          m.summary,
          ...m.useCases,
          ...m.aliases,
          ...m.tags,
          ...m.technologies,
          ...m.files,
          ...body.flatMap((s) => [s.title, ...s.blocks.map((b) => b.text)]),
        ].join(" "),
        filters: {
          technology: m.technologies,
          version: Object.values(m.supports).map((v) => v.split(".")[0]!),
          type: [m.type],
          category: [m.category],
          tag: m.tags,
          status: [m.status],
        },
      }),
    );
  }
  check(await index.writeFiles({ outputPath: root + "pagefind" }));
} finally {
  await pagefind.close();
}

const files: Record<string, Uint8Array> = {};
const online = process.env.STACKATLAS_ORIGIN;
if (online && new URL(online).protocol !== "https:")
  throw Error("Expected HTTPS portal URL");
const replacement = online
  ? new URL("/" + scope + "offline/", online).href
  : "https://github.com/Sonooo/StackAtlas/releases";
const update =
  '<a href="' + replacement + '">Check for a replacement online</a>';
for (const entry of readdirSync(root, { recursive: true, encoding: "utf8" })) {
  const key = entry.replaceAll("\\", "/");
  if (
    key.startsWith(scope + "downloads/") &&
    /\.(txt|zip|json)$/.test(key) &&
    !key.endsWith("pack.json") &&
    !key.endsWith("stackatlas-0.1.0.zip")
  ) {
    files[key] = readFileSync(root + key);
  }
  if (!key.endsWith("/index.html") && key !== "index.html") continue;
  let html = readFileSync(root + key, "utf8");
  if (key === manual)
    html = html.replace(/<div id="bundle">[\s\S]*?<\/div>/, update);
  if (key === scope + "wizard/index.html")
    html =
      '<!doctype html><html lang="en"><meta charset="utf-8"><title>Wizard online only</title><h1>Wizard online only</h1><a href="/' +
      scope +
      'starters/taskflow/">Use the included ZIP or assemble by hand</a></html>';
  html = html.replace(
    /(href|action|src)="\/([^"#]*)(#[^"]*)?"/g,
    (_, attr, target, anchor) => {
      const destination =
        !target || target.endsWith("/") ? target + "index.html" : target;
      return (
        attr +
        '="' +
        path.relative(path.dirname(key), destination) +
        (anchor || "") +
        '"'
      );
    },
  );
  files[key] = strToU8(html);
}
for (const key of Object.keys(files).filter((k) => k.endsWith(".html"))) {
  for (const [, ref] of new TextDecoder()
    .decode(files[key])
    .matchAll(/(?:href|action|src)="([^"#]+)(?:#[^"]*)?"/g)) {
    if (!ref || ref.startsWith("https:") || ref.startsWith("http:")) continue;
    const target = path.join(path.dirname(key), ref);
    if (!Object.hasOwn(files, target)) throw Error(key + " broken link " + ref);
  }
}
files["LICENSE.md"] = readFileSync("LICENSE.md");
files["SHA256SUMS"] = strToU8(
  Object.keys(files)
    .sort()
    .map((key) => sha(files[key]!) + "  " + key + "\n")
    .join(""),
);
const zip = stored(files);
writeFileSync(out + "stackatlas-0.1.0.zip", zip);
const page = readFileSync(root + manual, "utf8");
writeFileSync(
  root + manual,
  page.replace("DOCS_BYTES", String(zip.length)).replace("DOCS_SHA", sha(zip)),
);
console.log("Offline snapshot", zip.length, sha(zip));
