import Image from "next/image";
import { Heading } from "@/components/shared/heading";
import { Lines } from "@/components/shared/lines";
import { WhatsAppButton } from "@/components/shared/whatsapp-button";
import { getContent } from "@/lib/content/store";

export async function LeadingCompany() {
  const { text, companyPoints, links } = await getContent();
  return (
    <section className="mx-auto grid max-w-[1440px] items-center gap-10 px-5 py-9 md:grid-cols-[2fr_3fr] md:px-14 xl:grid-cols-[479px_1fr] xl:items-start xl:gap-5 xl:pr-[100px] xl:pb-0 xl:pl-[98px]">
      <Image
        src="/images/engineer.png"
        alt="Site engineer in a yellow helmet reading building plans"
        width={479}
        height={561}
        className="mx-auto h-auto w-full max-w-[360px] md:max-w-[479px]"
      />
      <div className="xl:pt-[48px]">
        <p className="inline-flex h-9 items-center bg-graphite px-[9px] text-[20px] tracking-[-0.03em] text-white md:text-[26px]">
          {text.companyLabel}
        </p>
        <Heading className="mt-3 text-[clamp(26px,2.78vw,40px)] leading-[1.15] font-medium tracking-[-0.03em]">
          <Lines text={text.companyTitle} />
        </Heading>
        <p className="mt-[11px] max-w-[700px] text-[clamp(16px,1.39vw,20px)] leading-[1.6] font-light tracking-[-0.009em] text-black/90">
          <Lines text={text.companyText} />
        </p>
        <ul className="mt-[27px] flex whitespace-nowrap flex-wrap gap-x-[22px] gap-y-4 text-[18px] leading-[22px] tracking-[-0.02em] xl:grid xl:grid-cols-[199px_205px_auto] xl:justify-start xl:gap-x-0 xl:text-[20px]">
          {companyPoints.map(({ line1, line2, image }, i) => (
            <li key={i} className="flex items-center gap-3 xl:first:text-[18px]">
              <Image src={image} alt="" width={50} height={54} className="h-[50px] w-[46px] object-contain" />
              <span>
                {line1}
                <br />
                {line2}
              </span>
            </li>
          ))}
        </ul>
        <WhatsAppButton href={links.consultation} className="mt-[26px] h-[39px] px-[11px] pr-4">Book A Consultation</WhatsAppButton>
      </div>
    </section>
  );
}
