/** The text editor's document format. Only the parts listed here are ever stored or shown. */
export type Mark = { type: string; attrs?: { href?: string } };
export type DocNode = {
  type: string;
  text?: string;
  attrs?: { level?: number; src?: string; alt?: string; start?: number };
  marks?: Mark[];
  content?: DocNode[];
};

const BLOCKS = new Set(["doc", "paragraph", "bulletList", "orderedList", "listItem", "blockquote"]);
const MARKS = new Set(["bold", "italic", "underline", "strike"]);
const MAX_DEPTH = 20;

export const emptyDoc: DocNode = { type: "doc", content: [{ type: "paragraph" }] };

type Checks = { isLink: (href: string) => boolean; isImage: (src: string) => boolean };

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;

function cleanMarks(raw: unknown, { isLink }: Checks) {
  const marks: Mark[] = [];
  for (const mark of Array.isArray(raw) ? raw : []) {
    if (!isObject(mark)) continue;
    const href = isObject(mark.attrs) ? mark.attrs.href : undefined;
    if (mark.type === "link" && typeof href === "string" && isLink(href)) marks.push({ type: "link", attrs: { href } });
    else if (typeof mark.type === "string" && MARKS.has(mark.type)) marks.push({ type: mark.type });
  }
  return marks;
}

function cleanNode(raw: unknown, checks: Checks, depth: number): DocNode | null {
  if (!isObject(raw) || depth > MAX_DEPTH) return null;
  const attrs = isObject(raw.attrs) ? raw.attrs : {};
  const content = () =>
    (Array.isArray(raw.content) ? raw.content : []).flatMap((child) => cleanNode(child, checks, depth + 1) ?? []);

  switch (raw.type) {
    case "text": {
      if (typeof raw.text !== "string" || !raw.text) return null;
      const marks = cleanMarks(raw.marks, checks);
      return { type: "text", text: raw.text, ...(marks.length && { marks }) };
    }
    case "hardBreak":
    case "horizontalRule":
      return { type: raw.type };
    case "heading":
      return { type: "heading", attrs: { level: attrs.level === 3 ? 3 : 2 }, content: content() };
    case "image":
      if (typeof attrs.src !== "string" || !checks.isImage(attrs.src)) return null;
      return { type: "image", attrs: { src: attrs.src, alt: typeof attrs.alt === "string" ? attrs.alt.slice(0, 160) : "" } };
    default:
      if (typeof raw.type !== "string" || !BLOCKS.has(raw.type)) return null;
      return {
        type: raw.type,
        ...(raw.type === "orderedList" && Number.isInteger(attrs.start) && { attrs: { start: Number(attrs.start) } }),
        content: content(),
      };
  }
}

/** Drops anything the website shouldn't show, such as scripts or unsafe links. */
export function cleanDoc(raw: unknown, checks: Checks): DocNode {
  const doc = cleanNode(raw, checks, 0);
  return doc?.type === "doc" ? doc : emptyDoc;
}

export const docText = (node: DocNode): string =>
  node.type === "text" ? node.text! : (node.content ?? []).map(docText).join(node.type === "paragraph" || node.type === "heading" ? "" : " ");

export const hasContent = (node: DocNode): boolean =>
  node.type === "image" || Boolean(node.text?.trim()) || (node.content ?? []).some(hasContent);

export const slugify = (text: string) =>
  text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f'’]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "");
