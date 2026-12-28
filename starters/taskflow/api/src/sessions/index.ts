import { createHash, randomBytes } from "node:crypto";
import type { Pool } from "pg";
import type { Router } from "express";
import { transaction } from "../db/pool.ts";
import { Failure } from "../errors/index.ts";
import type { Config } from "../security/index.ts";
import { credentials, registration } from "../../../shared/contracts/index.ts";
import { encode, verify } from "../users/password.ts";
const digest = (s: string) => createHash("sha256").update(s).digest("hex");
const fields = 'id,email,display_name AS "displayName"';
const expired =
  "expires_at<=now() OR last_seen_at<=now()-interval '30 minutes'";
export function purge(pool: Pool) {
  return pool.query("DELETE FROM sessions WHERE " + expired);
}
export function identity(router: Router, pool: Pool, cfg: Config) {
  const cookie = cfg.secure ? "__Host-taskflow" : "taskflow-local";
  const options = {
    path: "/",
    secure: cfg.secure,
    httpOnly: true,
    sameSite: "lax" as const,
  };
  const dummy = encode(randomBytes(24).toString("hex"));
  router.get("/config", (_req, res) => {
    res.json({ registrationEnabled: cfg.registrationEnabled });
  });
  router.post("/auth/register", async (req, res) => {
    if (!cfg.registrationEnabled)
      throw new Failure(403, "Registration disabled");
    const { email, password, displayName } = registration.parse(req.body);
    const { rows } = await pool.query(
      "INSERT INTO users(email,password_hash,display_name) VALUES($1,$2,$3) RETURNING " +
        fields,
      [email, await encode(password), displayName],
    );
    res.status(201).json({ data: rows[0] });
  });
  router.post("/auth/login", async (req, res) => {
    const { email, password } = credentials.parse(req.body);
    const user = (
      await pool.query(
        "SELECT " + fields + ",password_hash FROM users WHERE email=$1",
        [email],
      )
    ).rows[0];
    if (
      !(await verify(user?.password_hash ?? (await dummy), password)) ||
      !user
    )
      throw new Failure(401, "Invalid email or password");
    const token = randomBytes(32).toString("hex");
    await transaction(pool, async (c) => {
      if (req.cookies[cookie])
        await c.query("DELETE FROM sessions WHERE token_hash=$1", [
          digest(req.cookies[cookie]),
        ]);
      await c.query(
        "INSERT INTO sessions(token_hash,user_id,expires_at) VALUES ($1,$2,now()+interval '12 hours')",
        [digest(token), user.id],
      );
    });
    res.cookie(cookie, token, options).json({
      data: { id: user.id, email: user.email, displayName: user.displayName },
    });
  });
  router.use(async (req, res, next) => {
    const token = req.cookies[cookie];
    if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token))
      throw new Failure(401, "Sign in required");
    const { rows } = await pool.query(
      `UPDATE sessions SET last_seen_at=now() FROM users WHERE token_hash=$1 AND users.id=user_id AND NOT (` +
        expired +
        ') RETURNING users.id,users.email,users.display_name AS "displayName"',
      [digest(token)],
    );
    if (!rows[0]) throw new Failure(401, "Session expired");
    res.locals.user = rows[0];
    next();
  });
  router.get("/auth/me", (_req, res) => {
    res.json({ data: res.locals.user });
  });
  router.post("/auth/logout", async (req, res) => {
    await pool.query("DELETE FROM sessions WHERE token_hash=$1", [
      digest(req.cookies[cookie]),
    ]);
    res.clearCookie(cookie, options).status(204).end();
  });
}
