import { createHash } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
export const archive = "/r/0.1.0/downloads/taskflow-0.1.0.zip";
export async function probe(origin: string, expected: string) {
  const base = new URL(origin);
  if (
    base.origin !== origin ||
    (!["127.0.0.1", "localhost"].includes(base.hostname) &&
      base.protocol !== "https:") ||
    !/^[\da-f]{64}$/.test(expected)
  )
    throw Error("Expected portal origin and SHA-256");
  const paths = ["/", "/r/0.1.0/components/project-roles/", archive];
  const checks = await Promise.all(
    paths.map(async (path) => {
      try {
        const response = await fetch(origin + path, {
          redirect: "error",
          cache: "no-store",
          signal: AbortSignal.timeout(15000),
        });
        if (response.status !== 200) return false;
        if (path === archive)
          return (
            createHash("sha256")
              .update(Buffer.from(await response.arrayBuffer()))
              .digest("hex") === expected
          );
        return (await response.text()).includes(
          path === "/" ? "StackAtlas" : "Project permissions",
        );
      } catch {
        return false;
      }
    }),
  );
  return checks.every(Boolean);
}
export function consecutive(prior: number, ok: boolean) {
  return ok ? 0 : prior + 1;
}
if (import.meta.main) {
  let failures = 0;
  do {
    const start = Date.now();
    const ok = await probe(
      process.env.PORTAL_ORIGIN!,
      process.env.STARTER_SHA256!,
    );
    failures = consecutive(failures, ok);
    console.log(JSON.stringify({ at: new Date().toISOString(), ok, failures }));
    if (failures >= 3) {
      console.error("ALERT: three consecutive failed portal checks");
      process.exitCode = 1;
      break;
    }
    if (!process.argv.includes("--watch")) {
      process.exitCode = ok ? 0 : 1;
      break;
    }
    await delay(Math.max(0, 300000 - (Date.now() - start)));
  } while (true);
}
