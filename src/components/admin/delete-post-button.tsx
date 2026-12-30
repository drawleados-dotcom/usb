"use client";

import { useRouter } from "next/navigation";
import { deletePost } from "@/lib/blog/actions";
import { ConfirmButton } from "./confirm-button";

export function DeletePostButton({ id, title }: { id: number; title: string }) {
  const router = useRouter();
  return (
    <ConfirmButton
      title="Delete this post?"
      text={`“${title}” will be removed from your website for good.`}
      label="Delete post"
      action={async () => {
        const result = await deletePost(id);
        if (!result.error) router.replace("/admin/blogs");
        return result;
      }}
    >
      Delete
    </ConfirmButton>
  );
}
