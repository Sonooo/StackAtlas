import { defineConfig } from "vitest/config";
export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    coverage: {
      provider: "v8",
      include: ["packages/contracts/catalog.ts", "packages/planner/index.ts"],
      thresholds: {
        statements: 80,
        branches: 80,
        "packages/planner/index.ts": { branches: 90 },
      },
    },
  },
});
