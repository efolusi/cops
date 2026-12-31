import { spawn } from "node:child_process"
import { existsSync, mkdtempSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { stopAndRemove } from "./browser/chrome"

// Seen: the profile folder removed while Chrome still wrote to it (ENOTEMPTY after every test had passed). The
// stand-in browser goes on writing for a second after it is told to stop, as Chrome does while it saves its profile.
describe("the end of a browser run", () => {
  it("removes the profile only when the browser is gone", async () => {
    const profile = mkdtempSync(join(tmpdir(), "cops-site-stop-"))
    const script = `
      const { mkdirSync, writeFileSync } = require("node:fs"); const { join } = require("node:path");
      let n = 0;
      const write = () => { mkdirSync(join(process.argv[1], "d"), { recursive: true }); writeFileSync(join(process.argv[1], "d", String(n++)), "x"); };
      setInterval(write, 5);
      process.on("SIGTERM", () => setTimeout(() => { write(); process.exit(0); }, 1000));
      write(); process.stdout.write("ready");`
    const child = spawn(process.execPath, ["-e", script, profile], { stdio: ["ignore", "pipe", "inherit"] })
    await new Promise((r) => child.stdout!.once("data", r))
    await stopAndRemove(child, profile)
    expect(child.exitCode).toBe(0)
    expect(existsSync(profile)).toBe(false)
  })
})
