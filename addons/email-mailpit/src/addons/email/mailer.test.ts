import { test } from "node:test";
import assert from "node:assert/strict";
import { createMemoryMailer } from "./mailer.ts";

test("delivers valid messages and rejects header injection", async () => {
  const mailer = createMemoryMailer();
  const res = await mailer.send({
    to: "dev@example.test",
    subject: "Welcome",
    text: "Hello from StackAtlas",
  });
  assert.equal(res.id, "mem-1");
  assert.equal(mailer.sent.length, 1);

  await assert.rejects(
    () =>
      mailer.send({
        to: "dev@example.test",
        subject: "Bad\r\nBcc: evil@example.test",
        text: "blocked",
      }),
    /Header injection/,
  );
});
