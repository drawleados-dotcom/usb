"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { savePost } from "@/lib/blog/actions";
import { slugify } from "@/lib/blog/doc";
import { detailFields, postFields, postSeoFields } from "@/lib/blog/fields";
import type { PostInput } from "@/lib/blog/store";
import type { FieldErrors, Item } from "@/lib/content/schema";
import { FieldGrid } from "./fields";
import { inputClass } from "./form";
import { RichText } from "./rich-text";
import { SaveBar } from "./save-bar";
import { useUnsavedWarning } from "./use-unsaved-warning";

const card = "rounded-xl border border-black/10 bg-white p-5 md:p-7";
const title = "mb-5 font-heading text-[18px] font-semibold text-navy";

function Labelled({ id, label, help, error, children }: { id: string; label: string; help?: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[14px] font-medium text-ink">{label}</label>
      {children}
      {(error ?? help) && <p id={`${id}-note`} className={error ? "mt-1.5 text-[13px] text-red-700" : "mt-1.5 text-[13px] text-slate-light"}>{error ?? help}</p>}
    </div>
  );
}

export function PostEditor({ id, initial }: { id: number | null; initial: PostInput }) {
  const router = useRouter();
  const [saved, setSaved] = useState(initial);
  const [post, setPost] = useState(initial);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [notice, setNotice] = useState<{ tone: "error" | "success"; text: string } | null>(null);
  /** Remounts the text editor when changes are discarded. */
  const [version, setVersion] = useState(0);
  const [pending, startTransition] = useTransition();
  const dirty = post !== saved;
  useUnsavedWarning(dirty);

  function change(values: Partial<PostInput>) {
    setPost((current) => ({ ...current, ...values }));
    setErrors((current) => Object.fromEntries(Object.entries(current).filter(([key]) => !(key in values))));
    setNotice(null);
  }

  function save() {
    startTransition(async () => {
      try {
        const result = await savePost(id, post);
        setErrors(result.errors ?? {});
        if (result.error) return setNotice({ tone: "error", text: result.error });
        const next = { ...post, slug: result.slug ?? post.slug };
        setPost(next);
        setSaved(next);
        setNotice({ tone: "success", text: next.status === "published" ? "Saved. The article is on your website." : "Draft saved. It isn't on your website yet." });
        if (id === null) router.replace(`/admin/blogs/${result.id}`);
      } catch {
        setNotice({ tone: "error", text: "Your changes weren't saved. Check your connection and try again." });
      }
    });
  }

  const grid = (fields: typeof postFields) => (
    <FieldGrid idPrefix="post" fields={fields} data={post as unknown as Item} errors={errors} onChange={(name, value) => change({ [name]: value })} />
  );

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
      className="grid gap-6"
    >
      <section className={card}>{grid(postFields)}</section>

      <section className={card}>
        <h2 id="article-label" className={title}>Article</h2>
        <RichText key={version} initial={post.body} labelledBy="article-label" onChange={(body) => change({ body })} />
        {errors.body && <p className="mt-1.5 text-[13px] text-red-700">{errors.body}</p>}
      </section>

      <section className={card}>
        <h2 className={title}>Publishing</h2>
        <div className="mb-5 grid gap-5 md:grid-cols-2">
          <Labelled id="post-status" label="Status">
            <select id="post-status" value={post.status} onChange={(event) => change({ status: event.target.value as PostInput["status"] })} className={inputClass}>
              <option value="draft">Draft, hidden</option>
              <option value="published">Published</option>
            </select>
          </Labelled>
          <Labelled id="post-date" label="Date" error={errors.date}>
            <input id="post-date" type="date" value={post.date} aria-invalid={errors.date ? true : undefined} onChange={(event) => change({ date: event.target.value })} className={inputClass} />
          </Labelled>
        </div>
        {grid(detailFields)}
      </section>

      <section className={card}>
        <h2 className={title}>SEO</h2>
        <div className="mb-5">
          <Labelled id="post-slug" label="Web address" error={errors.slug} help={`/blog/${slugify(post.slug || post.title) || "…"}. Changing it later breaks links people already have.`}>
            <input
              id="post-slug"
              value={post.slug}
              maxLength={80}
              placeholder={slugify(post.title)}
              aria-invalid={errors.slug ? true : undefined}
              aria-describedby="post-slug-note"
              onChange={(event) => change({ slug: event.target.value })}
              className={inputClass}
            />
          </Labelled>
        </div>
        {grid(postSeoFields)}
      </section>

      <SaveBar
        dirty={dirty}
        pending={pending}
        notice={notice}
        className="mt-0"
        onDiscard={() => {
          setPost(saved);
          setErrors({});
          setNotice(null);
          setVersion(version + 1);
        }}
      />
    </form>
  );
}
