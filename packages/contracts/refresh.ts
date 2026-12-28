import { inventory } from "./catalog.ts";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { deepStrictEqual } from "node:assert";
const path = "catalog/taskflow-m1.json";
const lock = JSON.parse(readFileSync(path, "utf8"));
const base = "starters/taskflow/";
const paths = inventory(base);
deepStrictEqual(
  paths,
  Object.keys(lock.owners).sort(),
  "Review file ownership before refreshing hashes",
);
lock.hashes = Object.fromEntries(
  paths.map((file) => [
    file,
    createHash("sha256")
      .update(readFileSync(base + file))
      .digest("hex"),
  ]),
);
writeFileSync(path, JSON.stringify(lock, null, 2) + "\n");
