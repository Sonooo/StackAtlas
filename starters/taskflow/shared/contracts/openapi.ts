import { z } from "zod";
import {
  credentials,
  registration,
  membership,
  task,
  taskPatch,
  project,
  projectPatch,
  filters,
  paging,
} from "./index.ts";
import { mkdirSync, writeFileSync } from "node:fs";
const paths: Record<string, Record<string, unknown>> = {};
const json = (schema: z.ZodType) => z.toJSONSchema(schema, { io: "input" });
function add(
  method: string,
  path: string,
  status: number,
  body?: z.ZodType,
  query?: z.ZodObject,
) {
  const params: object[] = Array.from(path.matchAll(/\{(\w+)\}/g), (m) => ({
    name: m[1],
    in: "path",
    required: true,
    schema: { type: "string", format: "uuid" },
  }));
  if (query) {
    for (const [name, definition] of Object.entries(query.shape)) {
      params.push({
        name,
        in: "query",
        schema:
          name === "page" || name === "pageSize"
            ? {
                type: "integer",
                minimum: 1,
                maximum: name === "page" ? 2147483647 : 100,
              }
            : json(definition as z.ZodType),
      });
    }
  }
  if (method !== "get")
    params.push({
      name: "X-TaskFlow-Request",
      in: "header",
      required: true,
      schema: { const: "1" },
    });
  paths[path] ??= {};
  paths[path][method] = {
    parameters: params,
    security: [
      "/config",
      "/auth/login",
      "/auth/register",
      "/health/live",
      "/health/ready",
    ].includes(path)
      ? []
      : [{ session: [] }],
    requestBody: body
      ? {
          required: true,
          content: {
            "application/json": {
              schema: {
                ...json(body),
                ...(method === "patch" ? { minProperties: 1 } : {}),
              },
            },
          },
        }
      : undefined,
    responses: {
      [status]: {
        description:
          status === 204
            ? "No content"
            : query
              ? "Collection with data and pagination metadata"
              : "Success",
      },
      default: {
        description: "Error with code, message, fields and requestId",
      },
    },
  };
}
for (const path of ["/health/live", "/health/ready", "/config", "/auth/me"])
  add("get", path, 200);
add("post", "/auth/register", 201, registration);
add("post", "/auth/login", 200, credentials);
add("post", "/auth/logout", 204);
add("get", "/dashboard", 200, undefined, paging);
const p = "/projects/{projectId}";
const t = p + "/tasks";
for (const [collection, detail, create, patch, query] of [
  ["/projects", p, project, projectPatch, paging],
  [t, t + "/{taskId}", task, taskPatch, filters],
] as const) {
  add("get", collection, 200, undefined, query);
  add("post", collection, 201, create);
  add("get", detail, 200);
  add("patch", detail, 200, patch);
  add("delete", detail, 204);
}
add("get", p + "/members", 200, undefined, paging);
add("post", p + "/members", 201, membership);
add("delete", p + "/members/{userId}", 204);
export const spec = {
  openapi: "3.1.0",
  info: { title: "TaskFlow development API", version: "0.1.0" },
  servers: [{ url: "/api/v1" }],
  components: {
    securitySchemes: {
      session: { type: "apiKey", in: "cookie", name: "taskflow-local" },
    },
  },
  paths,
};
if (import.meta.main) {
  mkdirSync("dist", { recursive: true });
  writeFileSync("dist/openapi.json", JSON.stringify(spec, null, 2) + "\n");
}
