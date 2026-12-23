import { fileURLToPath } from "node:url"
import { defineConfig } from "vitest/config"

export default defineConfig({
  test: {
    include: ["**/*.test.ts"],
    // cops-cli is the release of the command line that CI downloads; test/cli-contract.test.ts runs the
    // program in it, and no test file is looked for there.
    exclude: ["**/node_modules/**", "**/.next/**", "**/.open-next/**", "cops-cli/**", ".scratch/**"],
    environment: "node",
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL(".", import.meta.url)),
    },
  },
})
