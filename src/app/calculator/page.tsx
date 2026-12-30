import { Calculator } from "@/components/calculator/calculator";
import { SiteShell } from "@/components/layout/site-shell";
import { Heading, Lead } from "@/components/shared/heading";
import { Lines } from "@/components/shared/lines";
import { SectionBadge } from "@/components/shared/section-badge";
import { calculatorConfig } from "@/lib/calculator/config";
import { pageMetadata } from "@/lib/content/metadata";
import { getContent } from "@/lib/content/store";
import { hasVoiceKey } from "@/lib/voice/gemini";

export async function generateMetadata() {
  return pageMetadata({ ...(await getContent()).seoCalculator, path: "/calculator" });
}

export default async function CalculatorPage() {
  const content = await getContent();
  const { calculator } = content;
  return (
    <SiteShell path="/calculator">
      <main className="bg-linear-to-b from-cream to-white to-[520px]">
        <div className="frame pt-10 pb-20 md:pt-16 md:pb-28">
          <div className="text-center">
            <SectionBadge>{calculator.badge}</SectionBadge>
            <Heading as="h1" className="mt-[18px]">
              <Lines text={calculator.title} />
            </Heading>
            <Lead className="mx-auto mt-3 max-w-[720px] text-[clamp(16px,1.39vw,20px)]">{calculator.text}</Lead>
          </div>
          <Calculator
            config={calculatorConfig(content)}
            disclaimer={calculator.disclaimer}
            voiceEnabled={await hasVoiceKey()}
            formText={content.calculatorForm}
            formFields={content.calculatorFields}
          />
        </div>
      </main>
    </SiteShell>
  );
}
