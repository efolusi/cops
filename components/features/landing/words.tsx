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
