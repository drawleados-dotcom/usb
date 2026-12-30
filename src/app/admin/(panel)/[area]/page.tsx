import type { Metadata } from "next";
import { AreaScreen } from "@/components/admin/panel-screen";
import { areas } from "@/lib/content/panels";

// Every admin page checks the sign-in first and may redirect, so it can't render instantly.
export const instant = false;

type Props = PageProps<"/admin/[area]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { area } = await params;
  return { title: areas.find((item) => item.path === area)?.title };
}

/** Forms, Header & footer, SEO and Settings. */
export default async function AreaPage({ params }: Props) {
  const { area } = await params;
  const account = { href: "/admin/settings/account", title: "Account", text: "Your sign-in email and password." };
  return <AreaScreen path={area} extra={area === "settings" ? [account] : []} />;
}
