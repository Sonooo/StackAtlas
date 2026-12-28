import { defineConfig } from "vitest/config";
export default defineConfig({
  test: {
    testTimeout: 15000,
    hookTimeout: 20000,
    coverage: {
      provider: "v8",
      include: ["api/src/**/*.ts", "db/**/*.ts", "shared/contracts/**/*.ts"],
      thresholds: {
        statements: 80,
        branches: 80,
        "api/src/access/**": { branches: 90 },
      },
    },
  },
});
