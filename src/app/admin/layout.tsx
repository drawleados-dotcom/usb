import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Website admin", template: "%s | Website admin" },
  description: null,
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return children;
}
