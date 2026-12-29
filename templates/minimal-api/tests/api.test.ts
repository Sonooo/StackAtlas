import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { loadConfig } from "../src/config.ts";
import { createSqliteStore } from "../src/db.ts";
import { createApp } from "../src/app.ts";

let baseUrl = "";
const store = createSqliteStore(":memory:");
const server = createApp(
  store,
  loadConfig({ NODE_ENV: "test", PORT: "0", DATABASE_PATH: ":memory:" }),
);

before(async () => {
  await new Promise<void>((resolve) =>
    server.listen(0, "127.0.0.1", () => resolve()),
  );
  const { port } = server.address() as AddressInfo;
  baseUrl = `http://127.0.0.1:${port}`;
});

after(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
  store.close();
});

describe("minimal-api", () => {
  it("reports liveness and readiness", async () => {
    const live = await fetch(`${baseUrl}/api/v1/health/live`);
    assert.equal(live.status, 200);
    assert.deepEqual(await live.json(), { status: "ok" });
    const ready = await fetch(`${baseUrl}/api/v1/health/ready`);
    assert.equal(ready.status, 200);
    assert.deepEqual(await ready.json(), { status: "ready" });
  });

  it("supports create, filter, patch and delete lifecycle", async () => {
    const bad = await fetch(`${baseUrl}/api/v1/items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "   " }),
    });
    assert.equal(bad.status, 422);

    const create = await fetch(`${baseUrl}/api/v1/items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "Verify backups", notes: "Check weekly" }),
    });
    assert.equal(create.status, 201);
    const created = (await create.json()) as { data: { id: string } };
    assert.equal(
      create.headers.get("location"),
      `/api/v1/items/${created.data.id}`,
    );

    const list = await fetch(`${baseUrl}/api/v1/items?q=backups&status=open`);
    assert.equal(list.status, 200);
    const listed = (await list.json()) as { data: { id: string }[] };
    assert.equal(listed.data.length, 1);

    const patch = await fetch(`${baseUrl}/api/v1/items/${created.data.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "done" }),
    });
    assert.equal(patch.status, 200);
    assert.equal(
      ((await patch.json()) as { data: { status: string } }).data.status,
      "done",
    );

    const del = await fetch(`${baseUrl}/api/v1/items/${created.data.id}`, {
      method: "DELETE",
    });
    assert.equal(del.status, 204);

    const missing = await fetch(`${baseUrl}/api/v1/items/${created.data.id}`);
    assert.equal(missing.status, 404);
  });

  it("rejects non-JSON writes and unknown fields", async () => {
    const wrongType = await fetch(`${baseUrl}/api/v1/items`, {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: "hello",
    });
    assert.equal(wrongType.status, 415);

    const extra = await fetch(`${baseUrl}/api/v1/items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "Valid", admin: true }),
    });
    assert.equal(extra.status, 422);
  });
});
