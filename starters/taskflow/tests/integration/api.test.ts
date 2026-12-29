import { test, beforeAll, expect } from "vitest";
import request from "supertest";
import { randomUUID } from "node:crypto";
import { db, prepare } from "./fixture.ts";
import { createApp } from "../../api/src/app.ts";
import { domain } from "../../api/src/dashboard/index.ts";
import { spec } from "../../shared/contracts/openapi.ts";
const app = createApp(db, domain);
const headers = { Origin: "http://localhost:8080", "X-TaskFlow-Request": "1" };
const api = "/api/v1";
async function signup(name: string) {
  const agent = request.agent(app).set(headers);
  const credentials = { email: name + "@example.test", password: randomUUID() };
  const { body } = await agent
    .post(api + "/auth/register")
    .send({ ...credentials, displayName: name })
    .expect(201);
  await agent
    .post(api + "/auth/login")
    .send(credentials)
    .expect(200);
  return { agent, user: body.data };
}
beforeAll(prepare);
test("describes project-scoped routes and strict Zod input contracts", () => {
  expect(Object.keys(spec.paths)).toHaveLength(14);
  expect(spec.paths["/projects/{projectId}/tasks"]?.post).toMatchObject({
    requestBody: {
      content: {
        "application/json": {
          schema: { additionalProperties: false, required: ["title"] },
        },
      },
    },
  });
});
test("owner and member CRUD, scoped filtering, immediate revocation and cascades", async () => {
  const { agent: a, user: owner } = await signup("owner");
  const { agent: b, user: member } = await signup("member");
  const { agent: c } = await signup("outside");
  const base = api + "/projects";
  const create = async (name: string) =>
    (await a.post(base).send({ name }).expect(201)).headers.location as string;
  const p = await create("Launch");
  const other = await create("Different");
  await a.patch(p).send({ ownerId: member.id }).expect(422);
  await a.patch(p).send({ name: "Renamed" }).expect(200);
  expect((await a.get(p)).body.data.name).toBe("Renamed");
  await c.get(p).expect(404);
  await a
    .post(p + "/members")
    .send({ email: owner.email })
    .expect(409);
  await a
    .post(p + "/members")
    .send({ email: member.email })
    .expect(201);
  await a
    .post(p + "/members")
    .send({ email: member.email })
    .expect(409);
  expect((await a.get(p + "/members")).body.meta.total).toBe(1);
  await b.delete(p).expect(403);
  await b.patch(p).send({ name: "No" }).expect(403);
  await b.get(p + "/members").expect(403);
  expect((await b.get(base)).body.meta.total).toBe(1);
  const tasks = p + "/tasks";
  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  await b.post(tasks).send({ title: "Bad", dueDate: "2027-02-30" }).expect(422);
  const t = (
    await b
      .post(tasks)
      .send({ title: "100% ready", priority: "high", dueDate: yesterday })
      .expect(201)
  ).body.data;
  await a.post(tasks).send({ title: "Today", dueDate: today }).expect(201);
  await a.post(tasks).send({ title: "Later" }).expect(201);
  await a.get(other + "/tasks/" + t.id).expect(404);
  await c.delete(tasks + "/" + t.id).expect(404);
  expect((await a.get(tasks + "/" + t.id)).body.data.createdBy).toBe(member.id);
  await a
    .patch(tasks + "/" + t.id)
    .send({})
    .expect(422);
  await a.get(tasks).query({ dueFrom: today, dueTo: yesterday }).expect(422);
  expect(
    (await b.get(tasks).query({ pageSize: 1, page: 7 })).body,
  ).toMatchObject({ data: [], meta: { total: 3 } });
  expect(
    (await b.get(tasks).query({ dueFrom: today, dueTo: today })).body.meta
      .total,
  ).toBe(1);
  expect(
    (
      await b
        .get(tasks)
        .query({ q: "%", status: "todo", priority: "high", bucket: "overdue" })
    ).body.data.map((x: { id: string }) => x.id),
  ).toEqual([t.id]);
  // The ordered page and count must see the same snapshot, even for tied timestamps.
  await db.query("UPDATE tasks SET created_at='2026-01-01T00:00:00Z'");
  const ordered = (await db.query("SELECT id FROM tasks ORDER BY id")).rows.map(
    (row) => row.id,
  );
  const pages = await Promise.all(
    [1, 2, 3].map((page) =>
      b.get(tasks).query({ pageSize: 1, page }).expect(200),
    ),
  );
  expect(pages.map((page) => page.body.data[0].id)).toEqual(ordered);
  expect(pages.every((page) => page.body.meta.total === 3)).toBe(true);
  const own = (await a.get(api + "/dashboard").expect(200)).body.data;
  expect(
    own.find((row: { name: string }) => row.name === "Different"),
  ).toMatchObject({ total: 0, open: 0, completed: 0, overdue: 0 });
  const summary = async () =>
    (await b.get(api + "/dashboard").expect(200)).body.data;
  expect(await summary()).toMatchObject([
    { total: 3, open: 3, overdue: 1, completed: 0 },
  ]);
  const updated = await b
    .patch(tasks + "/" + t.id)
    .send({ status: "done", dueDate: null })
    .expect(200);
  expect(updated.body.data.dueDate).toBeNull();
  expect(await summary()).toMatchObject([
    { open: 2, completed: 1, overdue: 0 },
  ]);
  await b.delete(tasks + "/" + t.id).expect(204);
  await a.delete(p + "/members/" + member.id).expect(204);
  await b.get(tasks).expect(404);
  await b.post(tasks).send({ title: "No" }).expect(404);
  expect(await summary()).toEqual([]);
  await a.delete(p).expect(204);
  expect((await db.query("SELECT id FROM tasks")).rowCount).toBe(0);
}, 30000);
