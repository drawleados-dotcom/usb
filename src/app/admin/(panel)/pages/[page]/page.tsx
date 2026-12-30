import { AreaScreen } from "@/components/admin/panel-screen";

// Every admin page checks the sign-in first and may redirect, so it can't render instantly.
export const instant = false;

export const metadata = { title: "Pages" };

export default async function PageSections({ params }: PageProps<"/admin/pages/[page]">) {
  return <AreaScreen path={`pages/${(await params).page}`} back={{ href: "/admin/pages", label: "Pages" }} />;
}
