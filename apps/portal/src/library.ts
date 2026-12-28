import { loadCatalog } from "@stackatlas/contracts";
import { resolve } from "node:path";
export const base = "/r/0.1.0";
export const groups = {
  frontend: "Frontend",
  backend: "Backend",
  database: "Database",
  devops: "DevOps",
};
export const library = () =>
  loadCatalog(resolve(process.cwd(), "../..")).sort((a, b) =>
    a.meta.aliases[0]!.localeCompare(b.meta.aliases[0]!),
  );
export const href = (id: string) => base + "/components/" + id + "/";
