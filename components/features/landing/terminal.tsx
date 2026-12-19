import type { ReactNode } from "react"
import { CopyButton } from "@/components/features/landing/copy-button"
import { Words } from "@/components/features/landing/words"
import { COPY, type Lang } from "@/lib/landing/copy"
import type { OutLine, Terminal as TerminalData } from "@/lib/landing/output"

/**
 * A block of what the command line prints: the command a person types, then its output, in the
 * words of the command line (lib/landing/output.ts). It is the product's own screen, so it is
 * drawn as one: no window dots, no typing effect. The frame says in words what the block is (a
 * real run, or text read from the source) and the exit code of the run. Colour only repeats what
 * the words say: severity, FAILED, passed, skipped.
 *
 * A line breaks only at a space. A wrapped line keeps its place: the lines under a finding hang
 * under its kind and a note hangs under its text, so a narrow screen shows the same columns.
 */

const SEVERITY = /^(critical|high|medium|low|info)( +)/
const INDENT = /^ {9}(?=\S)/

function Severity({ line, match }: { line: string; match: RegExpExecArray }) {
  return (
    <>
      <span className={`kl-sev kl-sev--${match[1]}`}>{match[1]}</span>
      {match[2]}
      <Words line={line.slice(match[0].length)} />
    </>
  )
}

/** The class and the content of one line of output. A `data-*` free, style free markup. */
function Line({ line, cut }: { line: OutLine; cut: { findings: string; line: string; lines: string; rest: string } }) {
  if (typeof line !== "string") {
    const text =
      line.cut === "findings"
        ? cut.findings.replace("{n}", String(line.n))
        : line.cut === "lines"
          ? cut.lines.replace("{n}", String(line.n))
          : line.cut === "line"
            ? cut.line
            : cut.rest
    return <span className="kl-out kl-out--cut">{text}</span>
  }
  if (line === "") return <span className="kl-out"> </span>

  const severity = SEVERITY.exec(line)
  if (severity) {
    return (
      <span className="kl-out kl-out--head">
        <Severity line={line} match={severity} />
      </span>
    )
  }
  const indented = INDENT.test(line)
  const text = indented ? line.replace(INDENT, "") : line
  let tone = ""
  let shape = ""
  if (indented) shape = "kl-out--in"
  if (indented && text.startsWith("at ")) tone = "kl-t-dim"
  if (/^blue team: FAILED/.test(line)) tone = "kl-t-bad"
  else if (/^blue team: passed/.test(line)) tone = "kl-t-ok"
  else if (/^dependency failed/.test(line)) tone = "kl-t-bad"
  else if (/^dependency skipped/.test(line)) tone = "kl-t-warn"
  else if (/^note: /.test(line)) shape = "kl-out--note"
  else if (/^not checked, /.test(line)) tone = "kl-t-dim"
  else if (line.startsWith("{")) shape = "kl-out--json"
  else if (/^Type the host name/.test(line)) shape = "kl-out--ask"
  return (
    <span className={["kl-out", shape, tone].filter(Boolean).join(" ")}>
      <Words line={text} />
    </span>
  )
}

export function Terminal({ data, lang, variant }: { data: TerminalData; lang: Lang; variant?: "hero" | "plain" }): ReactNode {
  const c = COPY[lang]
  const label = c.terminals[data.id]
  const cut = { findings: c.terminal.cutFindings, line: c.terminal.cutLine, lines: c.terminal.cutLines, rest: c.terminal.cutRest }
  return (
    <div className={`kl-term kl-term--${data.origin}${variant ? ` kl-term--${variant}` : ""}`} role="group" aria-label={label}>
      <div className="kl-term__bar">
        <span className="kl-term__label">{label}</span>
        {data.exit === undefined ? null : (
          <span className={`kl-term__exit${data.exit === 0 ? " kl-term__exit--ok" : ""}`}>
            {c.terminal.exit} {data.exit}
          </span>
        )}
        <CopyButton text={data.commands.join("\n")} label={`${c.terminal.copyWhat}: ${label}`} copy={c.terminal.copy} copied={c.terminal.copied} failed={c.terminal.copyFailed} />
      </div>
      <pre className="kl-code" tabIndex={0}>
        <code>
          {data.commands.map((command, index) => (
            <span key={index} className="kl-line">
              <span className="kl-prompt" aria-hidden="true">
                ${" "}
              </span>
              <Words line={command} />
            </span>
          ))}
          {data.lines.map((line, index) => (
            <Line key={index} line={line} cut={cut} />
          ))}
        </code>
      </pre>
    </div>
  )
}
