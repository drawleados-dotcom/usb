import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db, hasDb } from "@/lib/db";
import type { DocNode } from "./doc";

export const BLOG_TAG = "blog";

export type PostInput = {
  slug: string;
  title: string;
  excerpt: string;
  image: string;
  alt: string;
  category: string;
  author: string;
  /** YYYY-MM-DD */
  date: string;
  status: "draft" | "published";
  body: DocNode;
  seoTitle: string;
  seoDescription: string;
};
export type Post = PostInput & { id: number; updatedAt: number };

const toPost = (row: Record<string, unknown>): Post => ({
  id: Number(row.id),
  slug: String(row.slug),
  title: String(row.title),
  excerpt: String(row.excerpt),
  image: String(row.image),
  alt: String(row.alt),
  category: String(row.category),
  author: String(row.author),
  date: String(row.date),
  status: row.status === "published" ? "published" : "draft",
  body: JSON.parse(String(row.body)),
  seoTitle: String(row.seo_title),
  seoDescription: String(row.seo_description),
  updatedAt: Number(row.updated_at),
});

/** Every post, drafts too. Admin panel only. */
export const listPosts = () => db().prepare("SELECT * FROM posts ORDER BY date DESC, id DESC").all().map(toPost);

export function readPost(id: number) {
  const row = db().prepare("SELECT * FROM posts WHERE id = ?").get(id);
  return row ? toPost(row) : null;
}

/** For the public website. Saving a post refreshes it at once. */
export async function getPublishedPosts() {
  "use cache";
  cacheTag(BLOG_TAG);
  cacheLife("minutes");
  return hasDb() ? listPosts().filter((post) => post.status === "published") : [];
}

export const slugTaken = (slug: string, exceptId: number | null) =>
  Boolean(db().prepare("SELECT 1 FROM posts WHERE slug = ? AND id IS NOT ?").get(slug, exceptId));

export function writePost(id: number | null, post: PostInput) {
  const values = [
    post.slug, post.title, post.excerpt, post.image, post.alt, post.category, post.author,
    post.date, post.status, JSON.stringify(post.body), post.seoTitle, post.seoDescription, Date.now(),
  ];
  if (id === null) {
    const { lastInsertRowid } = db()
      .prepare(
        `INSERT INTO posts (slug, title, excerpt, image, alt, category, author, date, status, body, seo_title, seo_description, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(...values);
    return Number(lastInsertRowid);
  }
  db()
    .prepare(
      `UPDATE posts SET slug = ?, title = ?, excerpt = ?, image = ?, alt = ?, category = ?, author = ?, date = ?, status = ?,
       body = ?, seo_title = ?, seo_description = ?, updated_at = ? WHERE id = ?`,
    )
    .run(...values, id);
  return id;
}

export const removePost = (id: number) => db().prepare("DELETE FROM posts WHERE id = ?").run(id);
