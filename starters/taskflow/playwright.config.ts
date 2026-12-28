import { defineConfig } from "@playwright/test";
const baseURL = "http://127.0.0.1:18180";
export default defineConfig({
  testDir: "tests/e2e",
  workers: 1,
  timeout: 90000,
  use: { actionTimeout: 12000, baseURL, trace: "off" },
  webServer: {
    command: "node dev.ts",
    url: baseURL + "/api/v1/health/ready",
    reuseExistingServer: false,
    env: { APP_ORIGIN: baseURL, NODE_ENV: "test" },
    timeout: 60000,
  },
});
