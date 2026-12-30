import { MediaLibrary } from "@/components/admin/media-library";
import { PageTitle } from "@/components/admin/page-title";
import { requireAdmin } from "@/lib/auth/session";
import { listMedia, readMediaUsage } from "@/lib/media/store";

// Every admin page checks the sign-in first and may redirect, so it can't render instantly.
export const instant = false;

export const metadata = { title: "Media" };

export default async function MediaPage() {
  await requireAdmin();
  return (
    <>
      <PageTitle title="Media" text="Every photo on your website. Upload photos here, then choose them in any page, blog post or form." />
      <MediaLibrary items={listMedia()} usage={readMediaUsage()} />
    </>
  );
}
