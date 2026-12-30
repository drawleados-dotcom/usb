import assert from "node:assert/strict";
import test from "node:test";
import { cleanDoc, docText, emptyDoc, hasContent, slugify } from "./doc.ts";

const checks = { isLink: (href) => href.startsWith("https://"), isImage: (src) => src.startsWith("/uploads/") };
const clean = (...content) => cleanDoc({ type: "doc", content }, checks).content;

test("keeps formatting and safe links", () => {
  const paragraph = {
    type: "paragraph",
    content: [{ type: "text", text: "Hi", marks: [{ type: "bold" }, { type: "link", attrs: { href: "https://a.in" } }] }],
  };
  assert.deepEqual(clean(paragraph), [paragraph]);
});

test("drops unsafe links, unknown blocks and outside images", () => {
  assert.deepEqual(
    clean(
      { type: "paragraph", content: [{ type: "text", text: "x", marks: [{ type: "link", attrs: { href: "javascript:alert(1)" } }] }] },
      { type: "script", content: [{ type: "text", text: "bad" }] },
      { type: "image", attrs: { src: "https://evil.example/x.png" } },
    ),
    [{ type: "paragraph", content: [{ type: "text", text: "x" }] }],
  );
  assert.equal(cleanDoc("nonsense", checks), emptyDoc);
});

test("knows when an article is empty", () => {
  assert.equal(hasContent(emptyDoc), false);
  assert.equal(hasContent({ type: "doc", content: [{ type: "image", attrs: { src: "/uploads/a" } }] }), true);
  assert.equal(docText({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "a" }, { type: "text", text: "b" }] }] }), "ab");
});

test("makes web addresses from titles", () => {
  assert.equal(slugify("  How much does Chennai’s home cost? (2026) "), "how-much-does-chennais-home-cost-2026");
});
