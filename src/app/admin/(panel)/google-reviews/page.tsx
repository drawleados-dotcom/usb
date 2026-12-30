import { GoogleForm } from "@/components/admin/google-form";
import { PageTitle } from "@/components/admin/page-title";
import { PanelEditor } from "@/components/admin/panel-screen";
import { requireAdmin } from "@/lib/auth/session";
import { reviewsPanel } from "@/lib/content/panels";
import { readGoogleSettings } from "@/lib/google-reviews";

// Every admin page checks the sign-in first and may redirect, so it can't render instantly.
export const instant = false;

export const metadata = { title: "Google reviews" };

export default async function GoogleReviewsPage() {
  await requireAdmin();
  const { live, placeId, dailyLimit, apiKey } = readGoogleSettings();
  return (
    <>
      <PageTitle title="Google reviews" text="Connect your Google listing, or type reviews yourself." view={reviewsPanel.view} />
      <section className="mb-9">
        <h2 className="mb-4 font-heading text-[18px] font-semibold text-navy">Google connection</h2>
        <div className="rounded-xl border border-black/10 bg-white p-5 md:p-7">
          <GoogleForm live={live} placeId={placeId} dailyLimit={dailyLimit} keyEnd={apiKey.slice(-4)} />
        </div>
      </section>
      <PanelEditor path={reviewsPanel.id} />
    </>
  );
}
