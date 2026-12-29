import { getMinimalApiArchive } from "../../../../extensions";

export function GET() {
  const { bytes } = getMinimalApiArchive();
  return new Response(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": 'attachment; filename="minimal-api-0.1.0.zip"',
    },
  });
}
