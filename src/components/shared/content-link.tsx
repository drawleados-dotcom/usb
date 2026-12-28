import type { ComponentProps } from "react";

/** Opens other websites in a new tab. */
export function ContentLink({ href, ...props }: ComponentProps<"a"> & { href: string }) {
  const external = /^https?:/i.test(href);
  return <a href={href} {...(external && { target: "_blank", rel: "noopener noreferrer" })} {...props} />;
}
