import { fileURLToPath } from "node:url"
import { defineConfig } from "vitest/config"

// The tests that ask the built Worker itself (test/worker/): the redirects and the headers it adds are not in
// `next start`. They need `opennextjs-cloudflare preview` running and WORKER_URL pointing at it; CI runs them after
// the Worker build.
export default defineConfig({
  test: {
    include: ["test/worker/**/*.e2e.ts"],
    environment: "node",
    testTimeout: 120_000,
    hookTimeout: 60_000,
    fileParallelism: false,
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL(".", import.meta.url)),
    },
  },
})
