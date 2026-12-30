import { EnquiryPopup } from "@/components/site/enquiry-popup";
import { VisitTracker } from "@/components/site/visit-tracker";
import { getContent } from "@/lib/content/store";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

/** Header, footer and popup form around every public page. */
export async function SiteShell({ path, children }: { path: string; children: React.ReactNode }) {
  const { header, nav, links, popup, popupFields } = await getContent();
  return (
    <>
      <SiteHeader header={header} nav={nav} contact={links.contact} path={path} />
      {children}
      <SiteFooter path={path} />
      <EnquiryPopup popup={popup} fields={popupFields} />
      <VisitTracker />
    </>
  );
}
