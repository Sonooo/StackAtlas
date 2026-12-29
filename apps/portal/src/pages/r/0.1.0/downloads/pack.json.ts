import { taskflowProfile } from "../../../../archive";
export function GET() {
  return Response.json(taskflowProfile().sources.map((s) => s.text));
}
