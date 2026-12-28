import { getTaskflowArchive } from "../../../../archive";

export function GET() {
  const { manifest } = getTaskflowArchive();
  return new Response(JSON.stringify(manifest, null, 2) + "\n", {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
  });
}
