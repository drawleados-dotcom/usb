import { Heading } from "@/components/shared/heading";
import { Lines } from "@/components/shared/lines";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { getContent } from "@/lib/content/store";

export async function Faq() {
  const { text, faqs } = await getContent();
  return (
    <section id="faq" className="frame pt-16 pb-24 xl:pt-[164px] xl:pb-60">
      <Heading className="text-center text-[clamp(28px,3.34vw,48px)] leading-[1.208] font-medium tracking-[0.006em]">
        <Lines text={text.faqTitle} />
      </Heading>
      <Accordion type="single" collapsible defaultValue="faq-0" className="mx-auto mt-10 grid max-w-[837px] gap-5 md:gap-[41px] xl:mt-[57px]">
        {faqs.map((faq, i) => (
          <AccordionItem key={i} value={`faq-${i}`}>
            <AccordionTrigger>
              {i + 1}. {faq.question}
            </AccordionTrigger>
            <AccordionContent className="whitespace-pre-line">{faq.answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
