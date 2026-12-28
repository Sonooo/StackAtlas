import { getTaskflowArchive } from "../../../../archive";

export function GET() {
  const { bytes } = getTaskflowArchive();
  return new Response(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": 'attachment; filename="taskflow-0.1.0.zip"',
    },
  });
}
