import { ContactDetails } from "@/components/site/contact-details";
import { LeadForm } from "@/components/site/lead-form";
import { Heading, Lead } from "@/components/shared/heading";
import { Lines } from "@/components/shared/lines";
import { SectionBadge } from "@/components/shared/section-badge";
import { getContent } from "@/lib/content/store";

export async function Contact() {
  const { contactForm, contactFields, business } = await getContent();
  return (
    <section id="contact" className="bg-cream">
      <div className="frame grid items-start gap-10 py-16 lg:grid-cols-[1fr_minmax(0,560px)] lg:gap-16 xl:py-24">
        <div className="lg:sticky lg:top-28">
          <SectionBadge className="bg-white">{contactForm.badge}</SectionBadge>
          <Heading className="mt-[18px] text-navy">
            <Lines text={contactForm.title} />
          </Heading>
          <Lead className="mt-4 max-w-[520px] text-[clamp(16px,1.39vw,20px)]">
            <Lines text={contactForm.text} />
          </Lead>
          <ContactDetails business={business} className="mt-8 text-[17px] leading-7 text-navy [&_a:hover]:underline" />
        </div>
        <div className="relative overflow-hidden rounded-[24px] border border-cream-border bg-white p-5 shadow-[0_24px_60px_-24px_rgba(146,94,4,0.35)] md:p-9">
          <LeadForm form="contact" fields={contactFields} button={contactForm.button} note={contactForm.note} />
        </div>
      </div>
    </section>
  );
}
