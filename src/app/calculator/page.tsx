import type { Metadata } from "next";
import { Calculator } from "@/components/calculator/calculator";
import { SiteHeader } from "@/components/layout/site-header";
import { Heading, Lead } from "@/components/shared/heading";
import { Lines } from "@/components/shared/lines";
import { SectionBadge } from "@/components/shared/section-badge";
import { calculatorConfig } from "@/lib/calculator/config";
import { getContent } from "@/lib/content/store";

export const metadata: Metadata = {
  title: "House Construction Cost Calculator | Urban Space Builders",
  description: "Estimate the cost of building your home in Chennai, with a phase-wise budget, timeline and monthly EMI.",
};

export default async function CalculatorPage() {
  const content = await getContent();
  const { nav, links, calculator } = content;
  return (
    <>
      <SiteHeader nav={nav} contact={links.contact} path="/calculator" />
      <main className="bg-linear-to-b from-cream to-white to-[520px]">
        <div className="frame pt-10 pb-20 md:pt-16 md:pb-28">
          <div className="text-center">
            <SectionBadge>{calculator.badge}</SectionBadge>
            <Heading as="h1" className="mt-[18px]">
              <Lines text={calculator.title} />
            </Heading>
            <Lead className="mx-auto mt-3 max-w-[720px] text-[clamp(16px,1.39vw,20px)]">{calculator.text}</Lead>
          </div>
          <Calculator config={calculatorConfig(content)} disclaimer={calculator.disclaimer} />
        </div>
      </main>
    </>
  );
}
