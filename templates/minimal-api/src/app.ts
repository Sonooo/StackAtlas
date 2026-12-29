import {
  createServer,
  type IncomingMessage,
  type ServerResponse,
} from "node:http";
import { randomUUID } from "node:crypto";
import type { Config } from "./config.ts";
import type { ItemStatus, ItemStore } from "./db.ts";
import { log } from "./logger.ts";

class HttpError extends Error {
  status: number;
  code: string;
  fields: Record<string, string>;
  constructor(
    status: number,
    code: string,
    message: string,
    fields: Record<string, string> = {},
  ) {
    super(message);
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

function sendJson(
  res: ServerResponse,
  status: number,
  body: unknown,
  requestId: string,
  extraHeaders: Record<string, string> = {},
) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
    "X-Request-Id": requestId,
    "Content-Length": String(Buffer.byteLength(payload)),
    ...extraHeaders,
  });
  res.end(payload);
}

async function readJson(
  req: IncomingMessage,
  limitBytes: number,
): Promise<Record<string, unknown>> {
  const type = req.headers["content-type"] ?? "";
  if (!type.toLowerCase().startsWith("application/json")) {
    throw new HttpError(415, "unsupported_media_type", "Expected JSON");
  }
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > limitBytes) {
      throw new HttpError(413, "payload_too_large", "Request body too large");
    }
    chunks.push(buf);
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new HttpError(400, "invalid_json", "Malformed JSON body");
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new HttpError(400, "invalid_body", "Expected JSON object");
  }
  return parsed as Record<string, unknown>;
}

function validateItem(body: Record<string, unknown>, partial = false) {
  const allowed = new Set(["title", "notes", "status"]);
  const unknown = Object.keys(body).filter((k) => !allowed.has(k));
  if (unknown.length) {
    throw new HttpError(422, "validation_error", "Unknown fields", {
      [unknown[0]!]: "Unexpected field",
    });
  }
  const out: Partial<{ title: string; notes: string; status: ItemStatus }> = {};
  const fields: Record<string, string> = {};
  if (!partial || "title" in body) {
    if (typeof body.title !== "string") fields.title = "Must be a string";
    else {
      const trimmed = body.title.trim();
      if (!trimmed || trimmed.length > 160)
        fields.title = "Must be 1–160 characters";
      else out.title = trimmed;
    }
  }
  if ("notes" in body) {
    if (typeof body.notes !== "string" || body.notes.length > 2000)
      fields.notes = "Must be at most 2000 characters";
    else out.notes = body.notes.trim();
  }
  if ("status" in body) {
    if (body.status !== "open" && body.status !== "done")
      fields.status = "Must be open or done";
    else out.status = body.status;
  }
  if (Object.keys(fields).length) {
    throw new HttpError(422, "validation_error", "Invalid item fields", fields);
  }
  if (partial && !Object.keys(out).length) {
    throw new HttpError(422, "empty_patch", "Provide at least one field");
  }
  return out;
}

export function createApp(store: ItemStore, config: Config) {
  return createServer(async (req, res) => {
    const requestId = randomUUID();
    const start = Date.now();
    const method = req.method ?? "GET";
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    const path = url.pathname;

    try {
      if (path === "/api/v1/health/live" && method === "GET") {
        sendJson(res, 200, { status: "ok" }, requestId);
      } else if (path === "/api/v1/health/ready" && method === "GET") {
        store.ready();
        sendJson(res, 200, { status: "ready" }, requestId);
      } else if (path === "/api/v1/items" && method === "GET") {
        const rawStatus = url.searchParams.get("status");
        if (rawStatus && rawStatus !== "open" && rawStatus !== "done") {
          throw new HttpError(422, "validation_error", "Invalid status filter");
        }
        const limitRaw = Number(url.searchParams.get("limit") ?? "20");
        const limit =
          Number.isInteger(limitRaw) && limitRaw >= 1 && limitRaw <= 100
            ? limitRaw
            : 20;
        const data = store.list({
          status: rawStatus ? (rawStatus as ItemStatus) : undefined,
          q: url.searchParams.get("q")?.trim() || undefined,
          limit,
        });
        sendJson(res, 200, { data, meta: { total: data.length } }, requestId);
      } else if (path === "/api/v1/items" && method === "POST") {
        const input = validateItem(await readJson(req, config.bodyLimitBytes));
        const item = store.create({
          title: input.title!,
          notes: input.notes ?? "",
          status: input.status ?? "open",
        });
        sendJson(res, 201, { data: item }, requestId, {
          Location: `/api/v1/items/${item.id}`,
        });
      } else if (path.startsWith("/api/v1/items/")) {
        const id = path.slice("/api/v1/items/".length);
        if (!/^[0-9a-f-]{36}$/i.test(id)) {
          throw new HttpError(404, "not_found", "Resource not found");
        }
        if (method === "GET") {
          const item = store.get(id);
          if (!item)
            throw new HttpError(404, "not_found", "Resource not found");
          sendJson(res, 200, { data: item }, requestId);
        } else if (method === "PATCH") {
          const patch = validateItem(
            await readJson(req, config.bodyLimitBytes),
            true,
          );
          const item = store.update(id, patch);
          if (!item)
            throw new HttpError(404, "not_found", "Resource not found");
          sendJson(res, 200, { data: item }, requestId);
        } else if (method === "DELETE") {
          if (!store.remove(id))
            throw new HttpError(404, "not_found", "Resource not found");
          res.writeHead(204, { "X-Request-Id": requestId });
          res.end();
        } else {
          throw new HttpError(405, "method_not_allowed", "Method not allowed");
        }
      } else {
        throw new HttpError(404, "not_found", "Resource not found");
      }
    } catch (error) {
      if (error instanceof HttpError) {
        sendJson(
          res,
          error.status,
          {
            error: {
              code: error.code,
              message: error.message,
              fields: error.fields,
              requestId,
            },
          },
          requestId,
        );
      } else {
        log("error", "unhandled_error", { requestId, method, path });
        sendJson(
          res,
          500,
          {
            error: {
              code: "internal_error",
              message: "Unexpected error",
              fields: {},
              requestId,
            },
          },
          requestId,
        );
      }
    } finally {
      log("info", "http_request", {
        requestId,
        method,
        path,
        status: res.statusCode,
        durationMs: Date.now() - start,
      });
    }
  });
}
