import { alt, area, image, text, type Field } from "@/lib/content/schema";

export const postFields: Field[] = [
  text("title", "Title", { max: 140 }),
  area("excerpt", "Summary", { max: 300, help: "One or two sentences for the article list." }),
  image({ label: "Cover photo" }),
  alt,
];

export const detailFields: Field[] = [
  text("category", "Category", { max: 40, optional: true }),
  text("author", "Author", { max: 60, optional: true }),
];

export const postSeoFields: Field[] = [
  text("seoTitle", "Google title", { max: 70, optional: true, help: "Leave empty to use the article title." }),
  area("seoDescription", "Google description", { max: 200, optional: true, help: "Leave empty to use the summary." }),
];
