"use server";

import { updateTag } from "next/cache";
import { getAdmin, SIGNED_OUT } from "@/lib/auth/session";
import { IMAGE, LINK } from "@/lib/content/patterns";
import { validateSection, type FieldErrors, type Item } from "@/lib/content/schema";
import { cleanDoc, hasContent, slugify } from "./doc";
import { detailFields, postFields, postSeoFields } from "./fields";
import { BLOG_TAG, readPost, removePost, slugTaken, writePost, type PostInput } from "./store";

type Result = { id?: number; slug?: string; error?: string; errors?: FieldErrors };

const MAX_BODY = 500_000;
const isDate = (value: unknown): value is string =>
  typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));

export async function savePost(id: number | null, input: PostInput): Promise<Result> {
  if (!(await getAdmin())) return { error: SIGNED_OUT };
  if (id !== null && !(Number.isInteger(id) && readPost(id))) return { error: "This post no longer exists." };

  const published = input.status === "published";
  const all = [...postFields, ...detailFields, ...postSeoFields];
  // A draft only needs a title.
  const fields = published ? all : all.map((field) => (field.name === "title" ? field : { ...field, optional: true }));
  const { value: checked, errors } = validateSection({ key: "text", title: "", description: "", fields }, input);
  const value = checked as Item;

  const slug = slugify(String(input.slug || value.title));
  if (!slug) errors.slug = "Enter a web address using English letters or numbers.";
  else if (slugTaken(slug, id)) errors.slug = "Another post already uses this address.";
  if (!isDate(input.date)) errors.date = "Choose a date.";

  const body = cleanDoc(input.body, { isLink: (href) => LINK.test(href), isImage: (src) => IMAGE.test(src) });
  if (JSON.stringify(body).length > MAX_BODY) errors.body = "This article is too long. Split it into two.";
  else if (published && !hasContent(body)) errors.body = "Write the article before publishing it.";
  const problems = Object.values(errors);
  if (problems.length) return { error: `Not saved. ${problems.join(" ")}`, errors };

  const post = { ...value, slug, date: input.date, status: published ? "published" : "draft", body } as PostInput;
  const savedId = writePost(id, post);
  updateTag(BLOG_TAG);
  return { id: savedId, slug };
}

export async function deletePost(id: number): Promise<{ error?: string }> {
  if (!(await getAdmin())) return { error: SIGNED_OUT };
  removePost(Number(id));
  updateTag(BLOG_TAG);
  return {};
}
