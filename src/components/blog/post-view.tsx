import Image from "next/image";
import type { Post } from "@/lib/blog/store";
import { PostBody } from "./post-body";

const format = new Intl.DateTimeFormat("en-IN", { dateStyle: "long", timeZone: "UTC" });
export const postDate = (date: string) => format.format(new Date(date));

/** One article. Also used for the preview in the admin panel. */
export function PostView({ post }: { post: Post }) {
  return (
    <article className="mx-auto max-w-[760px]">
      {post.category && <p className="text-[15px] font-medium text-[#8a5a00]">{post.category}</p>}
      <h1 className="mt-2 font-heading text-[clamp(28px,3.34vw,46px)] leading-[1.15] font-semibold tracking-[-0.02em] text-balance text-navy">
        {post.title}
      </h1>
      <p className="mt-4 text-[15px] text-slate">
        <time dateTime={post.date}>{postDate(post.date)}</time>
        {post.author && ` by ${post.author}`}
      </p>
      {post.image && (
        <div className="relative my-8 aspect-video overflow-hidden rounded-[24px]">
          <Image src={post.image} alt={post.alt} fill preload sizes="(min-width: 800px) 760px, 100vw" className="object-cover" />
        </div>
      )}
      <PostBody body={post.body} />
    </article>
  );
}
