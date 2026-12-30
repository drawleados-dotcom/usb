import type { Metadata } from "next";
import { Inter, Montserrat } from "next/font/google";
import { getContent } from "@/lib/content/store";
import "./globals.css";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
});

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getContent();
  return {
    title: seo.siteName,
    // The changing address makes browsers fetch a new icon straight away.
    icons: { icon: `/favicon.ico?v=${encodeURIComponent(seo.favicon.split("/").pop() ?? "")}` },
    ...(seo.verification && { verification: { google: seo.verification } }),
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${montserrat.variable} ${inter.variable} antialiased`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
