import { Fragment } from "react";

/** Shows line breaks from the admin panel, on desktop only unless `always` is set. */
export function Lines({ text, always }: { text: string; always?: boolean }) {
  return text.split("\n").map((line, i) => (
    <Fragment key={i}>
      {i > 0 && (
        <>
          {" "}
          <br className={always ? undefined : "hidden xl:block"} />
        </>
      )}
      {line}
    </Fragment>
  ));
}
