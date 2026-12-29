import { test } from "node:test";
import assert from "node:assert/strict";
import { validateUpload } from "./policy.ts";

test("generates safe UUID keys and blocks disallowed types or oversized files", () => {
  const ok = validateUpload({
    filename: "../../evil.exe",
    contentType: "image/png",
    sizeBytes: 2048,
    scopePrefix: "project-1",
  });
  assert.match(ok.objectKey, /^project-1\/[0-9a-f-]{36}\.png$/);

  assert.throws(
    () =>
      validateUpload({
        filename: "script.html",
        contentType: "text/html",
        sizeBytes: 100,
        scopePrefix: "project-1",
      }),
    /Unsupported content type/,
  );

  assert.throws(
    () =>
      validateUpload(
        {
          filename: "big.pdf",
          contentType: "application/pdf",
          sizeBytes: 1024,
          scopePrefix: "project-1",
        },
        512,
      ),
    /Invalid file size/,
  );
});
