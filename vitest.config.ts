import { defineConfig } from "vitest/config";
export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    coverage: {
      provider: "v8",
      include: ["packages/contracts/catalog.ts"],
      thresholds: { statements: 80, branches: 80 },
    },
  },
});
