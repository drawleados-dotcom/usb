import type { Metadata } from "next";
import { PanelScreen } from "@/components/admin/panel-screen";
import { findPanel } from "@/lib/content/panels";

// Every admin page checks the sign-in first and may redirect, so it can't render instantly.
export const instant = false;

type Props = PageProps<"/admin/[area]/[panel]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { area, panel } = await params;
  return { title: findPanel(`${area}/${panel}`)?.title };
}

export default async function AreaPanelPage({ params }: Props) {
  const { area, panel } = await params;
  return <PanelScreen path={area} panel={panel} />;
}
