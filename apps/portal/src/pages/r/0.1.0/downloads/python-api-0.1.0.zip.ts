import { getPythonApiArchive } from "../../../../extensions";

export function GET() {
  const { bytes } = getPythonApiArchive();
  return new Response(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": 'attachment; filename="python-api-0.1.0.zip"',
    },
  });
}
