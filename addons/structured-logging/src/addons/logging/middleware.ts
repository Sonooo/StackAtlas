import { randomUUID } from "node:crypto";
import { createLogger } from "./logger.ts";

type Req = {
  method: string;
  path: string;
  header(name: string): string | undefined;
};
type Res = {
  statusCode: number;
  locals: Record<string, unknown>;
  setHeader(name: string, value: string): void;
  on(event: string, listener: () => void): void;
};

export function requestLogger(log = createLogger()) {
  return function (req: Req, res: Res, next: () => void) {
    const start = Date.now();
    const requestId =
      typeof res.locals.requestId === "string"
        ? res.locals.requestId
        : randomUUID();
    res.locals.requestId = requestId;
    res.setHeader("X-Request-Id", requestId);
    res.on("finish", () => {
      log("info", "http_request", {
        requestId,
        method: req.method,
        path: req.path,
        status: res.statusCode,
        durationMs: Date.now() - start,
      });
    });
    next();
  };
}
