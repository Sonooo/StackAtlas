import { test, expect } from "@playwright/test";
import {
  mkdtempSync,
  readFileSync,
  mkdirSync,
  writeFileSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import { join, resolve, dirname, sep } from "node:path";
import { unzipSync } from "fflate";
const downloads = "apps/portal/dist/r/0.1.0/downloads/";
const sha = (bytes: Uint8Array | string) =>
  createHash("sha256").update(bytes).digest("hex");
test.use({ javaScriptEnabled: true });
test("opens disconnected manual in a spaced path, searches and saves exact source", async ({
  page,
  context,
}) => {
  const dir = mkdtempSync(join(tmpdir(), "Atlas offline docs "));
  try {
    const files = unzipSync(readFileSync(downloads + "stackatlas-0.1.0.zip"));
    for (const [key, bytes] of Object.entries(files)) {
      const path = resolve(dir, key);
      expect(path.startsWith(dir + sep)).toBeTruthy();
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, bytes);
    }
    for (const line of new TextDecoder()
      .decode(files.SHA256SUMS)
      .trim()
      .split("\n")) {
      const [digest, name] = line.split("  ");
      expect(sha(files[name!]!)).toBe(digest);
    }
    const remote: string[] = [];
    page.on("request", (r) => {
      if (/^https?:/.test(r.url())) remote.push(r.url());
    });
    await context.setOffline(true);
    await page.goto(pathToFileURL(join(dir, "index.html")).href);
    await page.locator("#find").fill("RBAC");
    await page.locator("#find").press("Enter");
    await page.locator('[data-recipe="project-roles"]').click();
    await page.getByText("TaskFlow build guide").click();
    await page.locator('[data-recipe="production-proxy"]').click();
    await expect(page.locator("main")).toContainText("HTTP 200");
    const item = page.locator("details:has(.source)").first();
    await item.locator("summary").click();
    const download = page.waitForEvent("download");
    await item.getByText("Download file").click();
    expect(sha(readFileSync(await (await download).path()))).toBe(
      sha((await item.locator("code").textContent())!),
    );
    expect(remote).toEqual([]);
  } finally {
    rmSync(dir, { recursive: true, force: true, maxRetries: 4 });
  }
});
