import type { Express } from "express";
import express from "express";
import { randomUUID } from "node:crypto";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import cookieParser from "cookie-parser";
import { fail } from "../errors/index.ts";
export function configuration(env = process.env) {
  const local = env.NODE_ENV === "development" || env.NODE_ENV === "test";
  const origin = env.APP_ORIGIN ?? (local ? "http://localhost:8080" : "");
  const url = new URL(origin);
  if (
    url.origin !== origin ||
    (!local && url.protocol !== "https:") ||
    (local && !["localhost", "127.0.0.1"].includes(url.hostname))
  )
    throw Error("Invalid APP_ORIGIN");
  if (!local && !["true", "false"].includes(env.ALLOW_REGISTRATION ?? ""))
    throw Error("Set ALLOW_REGISTRATION explicitly");
  return {
    origin,
    secure: url.protocol === "https:",
    registrationEnabled: env.ALLOW_REGISTRATION !== "false",
  };
}
export type Config = ReturnType<typeof configuration>;
export function protect(app: Express, config: Config) {
  app.disable("x-powered-by");
  app.use(
    helmet({ strictTransportSecurity: config.secure ? undefined : false }),
  );
  app.use((_req, res, next) => {
    res.locals.requestId = randomUUID();
    res.set("Cache-Control", "no-store");
    next();
  });
  const limiter = (limit: number, windowMs: number) =>
    rateLimit({
      limit,
      windowMs,
      standardHeaders: "draft-8",
      legacyHeaders: false,
      handler: (_req, res) => fail(res, 429, "Too many requests"),
    });
  app.use(limiter(120, 60000));
  app.use(["/api/v1/auth/login", "/api/v1/auth/register"], limiter(10, 900000));
  app.use((req, res, next) => {
    if (!["GET", "HEAD"].includes(req.method)) {
      if (
        req.get("Origin") !== config.origin ||
        req.get("X-TaskFlow-Request") !== "1"
      )
        return fail(res, 403, "Untrusted request");
      if (
        req.method !== "DELETE" &&
        req.path !== "/api/v1/auth/logout" &&
        !req.is("application/json")
      )
        return fail(res, 415, "Expected JSON");
    }
    next();
  });
  app.use(cookieParser(), express.json({ limit: "64kb" }));
}
