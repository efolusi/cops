import { Fragment } from "react"

/**
 * One line of a command or of inline code, each word on one line of its box. A hyphen is a place
 * where a browser may break a line, which would cut `--only` in two; a word that cannot break
 * is taken out of that rule. The spaces stay plain text, so copying the text copies the command
 * as typed.
 */
export function Words({ line }: { line: string }) {
  return line.split(" ").map((word, index) => (
    <Fragment key={index}>
      {index > 0 ? " " : null}
      <span className="kl-word">{word}</span>
    </Fragment>
  ))
}

/** Text with `backticks` rendered as inline code. A backtick is never left in the page. */
export function Inline({ text }: { text: string }) {
  return (
    <>
      {text.split("`").map((part, index) =>
        index % 2 === 1 ? (
          <code key={index} className="kl-ic">
            <Words line={part} />
          </code>
        ) : (
          <Fragment key={index}>{part}</Fragment>
        ),
      )}
    </>
  )
}

/**
 * One or more command lines, each exactly as typed, breaking only at spaces. Each line is its own
 * line of the block with a `$` prompt and a hanging indent, so a wrapped line reads as the rest of
 * the command above it and not as a new command. The prompt is not part of the command: it is
 * hidden from screen readers and from selection, so copying a command leaves it out.
 */
export function Commands({ lines, label }: { lines: readonly string[]; label: string }) {
  return (
    <div className="kl-cmd" role="group" aria-label={label}>
      <pre className="kl-code" tabIndex={0}>
        <code>
          {lines.map((line, index) => (
            <span key={index} className="kl-line">
              <span className="kl-prompt" aria-hidden="true">
                ${" "}
              </span>
              <Words line={line} />
            </span>
          ))}
        </code>
      </pre>
    </div>
  )
}

/**
 * A command and what it printed. The output keeps its own indentation and breaks only at spaces;
 * a blank line stays a blank line.
 */
export function Transcript({ command, output, label }: { command: string; output: readonly string[]; label: string }) {
  return (
    <div className="kl-cmd" role="group" aria-label={label}>
      <pre className="kl-code kl-code--sample" tabIndex={0}>
        <code>
          <span className="kl-line">
            <span className="kl-prompt" aria-hidden="true">
              ${" "}
            </span>
            <Words line={command} />
          </span>
          {output.map((line, index) => (
            <span key={index} className="kl-out">
              {line === "" ? " " : <Words line={line} />}
            </span>
          ))}
        </code>
      </pre>
    </div>
  )
}
