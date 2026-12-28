import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  timeout: 180000,
  workers: 1,
  use: { browserName: "chromium", javaScriptEnabled: false },
});
