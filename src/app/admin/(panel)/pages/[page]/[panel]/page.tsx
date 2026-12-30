import { PanelScreen } from "@/components/admin/panel-screen";

// Every admin page checks the sign-in first and may redirect, so it can't render instantly.
export const instant = false;

export const metadata = { title: "Edit section" };

export default async function PageSection({ params }: PageProps<"/admin/pages/[page]/[panel]">) {
  const { page, panel } = await params;
  return <PanelScreen path={`pages/${page}`} panel={panel} />;
}
