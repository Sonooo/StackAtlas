import { loadCatalog } from "./catalog.ts";
for (const { meta, sources } of loadCatalog(process.cwd())) {
  console.log(
    meta.id,
    meta.version,
    meta.status,
    sources.length,
    "owned files verified",
  );
}
