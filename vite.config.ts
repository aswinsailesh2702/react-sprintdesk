import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/test/setup.ts",
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      include: ["src/features/**"],
      exclude: [
        "src/features/rendering/**",
        "src/features/tasks/model.compile-test.ts",
      ],
      thresholds: {
        statements: 80,
      },
    },
  },
});