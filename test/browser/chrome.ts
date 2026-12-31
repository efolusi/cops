import { spawn, type ChildProcess } from "node:child_process"
import { mkdtempSync, readFileSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

// A headless Chrome driven over the DevTools protocol, with no package beyond Node's own WebSocket: the tests in
// this folder read what the browser computed on a real page. --headless=new never shows a window.

const CHROME_PATHS: Record<string, string> = {
  darwin: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  linux: "/usr/bin/google-chrome",
}

type Message = { id?: number; method?: string; params?: Record<string, unknown>; sessionId?: string; result?: unknown; error?: { message: string } }

export type View = { width: number; theme: "light" | "dark"; motion?: boolean }

export class Tab {
  constructor(
    private chrome: Chrome,
    readonly sessionId: string,
    private targetId: string,
  ) {}
  send<T = Record<string, unknown>>(method: string, params: Record<string, unknown> = {}): Promise<T> {
    return this.chrome.send<T>(method, params, this.sessionId)
  }
  /** The value of an expression on the page; a promise is awaited. */
  async ev<T>(expression: string): Promise<T> {
    const r = await this.send<{ result: { value: T }; exceptionDetails?: { exception?: { description?: string }; text: string } }>("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    })
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text)
    return r.result.value
  }
  /** One key, pressed and let go, as a keyboard sends it. */
  async key(key: string, code: string, keyCode: number, shift = false) {
    const text = key === "Enter" ? "\r" : undefined
    const modifiers = shift ? 8 : 0
    await this.send("Input.dispatchKeyEvent", { type: text ? "keyDown" : "rawKeyDown", key, code, windowsVirtualKeyCode: keyCode, modifiers, ...(text ? { text } : {}) })
    await this.send("Input.dispatchKeyEvent", { type: "keyUp", key, code, windowsVirtualKeyCode: keyCode, modifiers })
  }
  tab() {
    return this.key("Tab", "Tab", 9)
  }
  /** Holds the pseudo-classes (hover, active, focus, focus-visible) on every element that matches `selector`. */
  async force(selector: string, states: string[]) {
    await this.send("DOM.enable")
    await this.send("CSS.enable")
    const { root } = await this.send<{ root: { nodeId: number } }>("DOM.getDocument", { depth: 0 })
    const { nodeIds } = await this.send<{ nodeIds: number[] }>("DOM.querySelectorAll", { nodeId: root.nodeId, selector })
    for (const nodeId of nodeIds) await this.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: states })
    return nodeIds.length
  }
  close() {
    return this.chrome.send("Target.closeTarget", { targetId: this.targetId })
  }
}

export class Chrome {
  private id = 0
  private pending = new Map<number, (m: Message) => void>()
  private listeners = new Set<(m: Message) => void>()
  private constructor(
    private ws: WebSocket,
    private child: ChildProcess,
    private profile: string,
  ) {
    ws.addEventListener("message", (e) => {
      const m = JSON.parse(String(e.data)) as Message
      if (m.id && this.pending.has(m.id)) {
        this.pending.get(m.id)!(m)
        this.pending.delete(m.id)
      } else this.listeners.forEach((f) => f(m))
    })
  }

  static async start(): Promise<Chrome> {
    const path = process.env.CHROME_PATH ?? CHROME_PATHS[process.platform]
    if (!path) throw new Error(`no Chrome for ${process.platform}: set CHROME_PATH`)
    const profile = mkdtempSync(join(tmpdir(), "cops-site-browser-"))
    // --hide-scrollbars: the headless overlay scrollbar otherwise shows as a grey strip in screenshots and flakes
    // width checks (Meridian design system). --use-mock-keychain / --password-store=basic keep headless Chrome from a
    // keychain prompt. One launch helper, used by every run.
    const child = spawn(path, ["--headless=new", `--user-data-dir=${profile}`, "--remote-debugging-port=0", "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--mute-audio", "--hide-scrollbars", "--use-mock-keychain", "--password-store=basic", "about:blank"], { stdio: "ignore" })
    let port = 0
    for (let i = 0; i < 300 && !port; i++) {
      await new Promise((r) => setTimeout(r, 100))
      try {
        port = parseInt(readFileSync(join(profile, "DevToolsActivePort"), "utf8"), 10) || 0
      } catch {
        // Chrome has not written the file yet
      }
    }
    if (!port) throw new Error("Chrome did not open its debugging port")
    const version = (await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()) as { webSocketDebuggerUrl: string }
    const ws = new WebSocket(version.webSocketDebuggerUrl)
    await new Promise((r) => ws.addEventListener("open", r, { once: true }))
    return new Chrome(ws, child, profile)
  }

  send<T>(method: string, params: Record<string, unknown> = {}, sessionId?: string): Promise<T> {
    return new Promise((resolve, reject) => {
      const id = ++this.id
      this.pending.set(id, (m) => (m.error ? reject(new Error(`${method}: ${m.error.message}`)) : resolve(m.result as T)))
      this.ws.send(JSON.stringify({ id, method, params, sessionId }))
    })
  }

  /**
   * Opens `url` at a width and a theme, with reduced motion, and waits for the load and the fonts. With
   * `opts.noScript` the page runs with JavaScript disabled, so a test reads what a reader with no script sees (the
   * server-rendered markup styled only by CSS and the emulated media) — the frame the header standard checks.
   */
  async open(url: string, view: View, opts: { noScript?: boolean } = {}): Promise<Tab> {
    const { targetId } = await this.send<{ targetId: string }>("Target.createTarget", { url: "about:blank" })
    const { sessionId } = await this.send<{ sessionId: string }>("Target.attachToTarget", { targetId, flatten: true })
    const tab = new Tab(this, sessionId, targetId)
    await tab.send("Page.enable")
    if (opts.noScript) await tab.send("Emulation.setScriptExecutionDisabled", { value: true })
    await tab.send("Emulation.setDeviceMetricsOverride", { width: view.width, height: view.width < 600 ? 844 : 900, deviceScaleFactor: 1, mobile: view.width < 600 })
    await tab.send("Emulation.setEmulatedMedia", {
      features: [
        { name: "prefers-color-scheme", value: view.theme },
        // Most tests read a still page, so motion is off by default; a test that reads the motion itself asks for it.
        { name: "prefers-reduced-motion", value: view.motion ? "no-preference" : "reduce" },
      ],
    })
    const loaded = new Promise<void>((resolve) => {
      const f = (m: Message) => {
        if (m.sessionId === sessionId && m.method === "Page.loadEventFired") {
          this.listeners.delete(f)
          resolve()
        }
      }
      this.listeners.add(f)
    })
    await tab.send("Page.navigate", { url })
    await loaded
    await tab.ev("document.fonts.ready.then(() => 1)")
    return tab
  }

  async stop() {
    this.ws.close()
    await stopAndRemove(this.child, this.profile)
  }
}

/**
 * Ends the browser, waits until it is gone, then removes its profile folder. Seen: the folder removed while Chrome
 * still wrote to it, so the run ended with ENOTEMPTY after every test had passed. Chrome's helper processes may
 * outlive it for a moment, so the removal is tried again for a few seconds.
 */
export async function stopAndRemove(child: ChildProcess, profile: string) {
  if (child.exitCode === null && child.signalCode === null) {
    const gone = new Promise((r) => child.once("exit", r))
    child.kill()
    const force = setTimeout(() => child.kill("SIGKILL"), 10_000)
    await gone
    clearTimeout(force)
  }
  rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
}

/** The page's own reading of colour and contrast (WCAG 2.x), as a script the tests run in the page. */
export const COLOUR = `
  const __cv = document.createElement('canvas').getContext('2d');
  const rgba = (c) => { const k = c.match(/^color\\(srgb ([\\d.]+) ([\\d.]+) ([\\d.]+)(?: \\/ ([\\d.]+))?\\)$/); if (k) return [k[1] * 255, k[2] * 255, k[3] * 255, k[4] === undefined ? 1 : +k[4]]; __cv.fillStyle = '#000'; __cv.fillStyle = c; const s = __cv.fillStyle; if (s[0] === '#') { const n = parseInt(s.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255, 1]; } const m = s.match(/[\\d.]+/g).map(Number); return [m[0], m[1], m[2], m[3] ?? 1]; };
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const blend = (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3])).concat(1);
  /** The opaque colour behind an element: its own background and every one under it, blended. */
  const behind = (el) => { const layers = []; for (let e = el; e; e = e.parentElement) { const c = rgba(getComputedStyle(e).backgroundColor); if (c[3] > 0) layers.push(c); if (c[3] >= 1) break; } let base = rgba(getComputedStyle(document.body).backgroundColor); if (base[3] < 1) base = [255, 255, 255, 1]; for (let i = layers.length - 1; i >= 0; i--) base = blend(layers[i], base); return base; };
  const label = (e) => (e.closest('[aria-label]')?.getAttribute('aria-label') || e.closest('.brandtile, .disc, button, a, li, div')?.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 40);
`
