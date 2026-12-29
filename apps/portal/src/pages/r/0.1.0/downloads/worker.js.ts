import { build } from "esbuild";
export async function GET() {
  const result = await build({
    entryPoints: ["../../packages/planner/worker.ts"],
    platform: "browser",
    bundle: true,
    minify: true,
    write: false,
  });
  return new Response(result.outputFiles[0]!.text, {
    headers: { "Content-Type": "application/javascript" },
  });
}
