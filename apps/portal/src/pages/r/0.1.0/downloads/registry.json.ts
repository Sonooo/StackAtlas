import { buildRegistry } from "../../../../extensions";

export function GET() {
  return new Response(JSON.stringify(buildRegistry(), null, 2) + "\n", {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}
