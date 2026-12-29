import { beforeAll, test, expect } from "vitest";
import { admin, db, prepare } from "./fixture.ts";
import { createApp } from "../../api/src/app.ts";
import { permission } from "../../api/src/access/index.ts";
import { configuration } from "../../api/src/security/index.ts";
import { purge } from "../../api/src/sessions/index.ts";
import { randomBytes } from "node:crypto";
import request from "supertest";
const app = createApp(db);
const api = request(app);
const headers = { Origin: "http://localhost:8080", "X-TaskFlow-Request": "1" };
const credentials = {
  email: "First@Example.test",
  password: randomBytes(20).toString("hex"),
};
const login = () =>
  api.post("/api/v1/auth/login").set(headers).send(credentials);
const me = (cookie: string) => api.get("/api/v1/auth/me").set("Cookie", cookie);
beforeAll(async () => {
  await api.get("/api/v1/health/live").expect(200);
  await api.get("/api/v1/health/ready").expect(503);
  await prepare();
});
test("production fails closed, registration can be disabled and permission decisions deny unknown users", async () => {
  expect(() =>
    configuration({
      NODE_ENV: "production",
      APP_ORIGIN: "http://example.test",
    }),
  ).toThrow();
  const config = configuration({
    NODE_ENV: "production",
    APP_ORIGIN: "https://example.test",
    ALLOW_REGISTRATION: "false",
  });
  const prod = request(createApp(db, undefined, config));
  await prod.get("/api/v1/config").expect(200, { registrationEnabled: false });
  await prod
    .post("/api/v1/auth/register")
    .set({ ...headers, Origin: config.origin })
    .send({})
    .expect(403);
  expect(permission(true, false, true)).toBe("owner");
  expect(permission(false, true, false)).toBe("member");
  expect(() => permission(false, true, true)).toThrow("Owner");
  expect(() => permission(false, false, false)).toThrow("not found");
});
test("enforces origin, content, body limits and safe errors", async () => {
  await api.get("/api/v1/health/ready").expect(200);
  await api.get("/api/v1/auth/me").expect(401);
  const path = "/api/v1/auth/register";
  await api.post(path).send({}).expect(403);
  await api
    .post(path)
    .set({ ...headers, Origin: "https://external.test" })
    .send({})
    .expect(403);
  await api.post(path).set(headers).send("bad").expect(415);
  await api
    .post(path)
    .set(headers)
    .send({ text: "a".repeat(70000) })
    .expect(413);
  const response = await api
    .post(path)
    .set(headers)
    .send({ email: "bad" })
    .expect(422);
  expect(response.body.error.requestId).toBeTruthy();
  expect(response.body.error.fields.email).toBeTruthy();
});
test("hashes passwords, rotates tokens, rejects logout replay and expires idle sessions", async () => {
  const auth = request(createApp(db));
  const register = () =>
    auth
      .post("/api/v1/auth/register")
      .set(headers)
      .send({ ...credentials, displayName: " First " });
  const result = await register().expect(201);
  expect(result.body.data).toEqual({
    id: expect.any(String),
    displayName: "First",
    email: "first@example.test",
  });
  await register().expect(409);
  const hash = (await admin.query("SELECT password_hash FROM users")).rows[0]
    .password_hash;
  expect(hash).toMatch(/^\$argon2id\$/);
  const bad = await auth
    .post("/api/v1/auth/login")
    .set(headers)
    .send({ ...credentials, password: credentials.password + "!" })
    .expect(401);
  expect(bad.body.error.message).toBe("Invalid email or password");
  const first = await login().expect(200);
  const old = first.headers["set-cookie"]![0]!;
  expect(old).toMatch(/HttpOnly; SameSite=Lax/);
  const fresh = (await login().set("Cookie", old).expect(200)).headers[
    "set-cookie"
  ]![0]!;
  await me(old).expect(401);
  const pair = fresh.split(";")[0]!;
  await me("other=1; " + pair).expect(200);
  await me("x-" + pair).expect(401);
  await me(fresh).expect(200);
  await api
    .post("/api/v1/auth/logout")
    .set(headers)
    .set("Cookie", fresh)
    .expect(204);
  await me(fresh).expect(401);
  const expired = (await login().expect(200)).headers["set-cookie"]![0]!;
  await admin.query(
    "UPDATE sessions SET last_seen_at=now()-interval '31 minutes'",
  );
  await me(expired).expect(401);
  expect((await purge(db)).rowCount).toBe(1);
});
test("rate limits repeated invalid authentication attempts", async () => {
  const client = request(createApp(db));
  for (let i = 0; i < 11; i++) {
    const response = await client
      .post("/api/v1/auth/login")
      .set(headers)
      .send({})
      .expect(i === 10 ? 429 : 422);
    if (i === 10) expect(response.headers["retry-after"]).toBeTruthy();
  }
});
