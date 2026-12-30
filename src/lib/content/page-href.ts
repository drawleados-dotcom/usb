/** Opens the popup form instead of going anywhere. */
export const ENQUIRY = "#enquiry";

/** Section links like #packages live on the homepage. The popup works on every page. */
export const pageHref = (href: string, path: string) =>
  path !== "/" && href.startsWith("#") && href !== ENQUIRY ? `/${href}` : href;
