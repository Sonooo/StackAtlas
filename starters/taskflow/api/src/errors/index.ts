import type { ErrorRequestHandler, Response } from "express";
import { ZodError } from "zod";
export class Failure extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}
const codes: Record<number, string> = {
  400: "bad_request",
  401: "unauthorized",
  403: "forbidden",
  404: "not_found",
  409: "conflict",
  413: "too_large",
  415: "media_type",
  422: "validation",
  429: "rate_limit",
  500: "internal",
  503: "unavailable",
};
export function fail(
  res: Response,
  status: number,
  message: string,
  fields: Record<string, string> = {},
) {
  res.status(status).json({
    error: {
      code: codes[status],
      message,
      fields,
      requestId: res.locals.requestId,
    },
  });
}
export const handleError: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) return next(err);
  if (err instanceof ZodError)
    return fail(
      res,
      422,
      "Check your input",
      Object.fromEntries(
        err.issues.map((i) => [i.path.join(".") || "form", i.message]),
      ),
    );
  if (err instanceof Failure) return fail(res, err.status, err.message);
  if (err.code === "23505")
    return fail(res, 409, "Already registered or added");
  if (err.status === 413) return fail(res, 413, "Request too large");
  if (err.status === 415) return fail(res, 415, "Unsupported content type");
  if (err.status === 400) return fail(res, 400, "Malformed request");
  if (["ECONNREFUSED", "57P01"].includes(err.code))
    return fail(res, 503, "Database unavailable");
  fail(res, 500, "Unexpected server error");
};
