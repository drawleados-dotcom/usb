import { CircleCheckBig } from "lucide-react";
import Image from "next/image";
import { ContentLink } from "@/components/shared/content-link";
import { Heading } from "@/components/shared/heading";
import { Lines } from "@/components/shared/lines";
import { SectionBadge } from "@/components/shared/section-badge";
import { Button } from "@/components/ui/button";
import { getContent } from "@/lib/content/store";

export async function Careers() {
  const { text, careerPerks, links } = await getContent();
  return (
    <section id="careers" className="frame grid items-start gap-12 pt-14 md:grid-cols-[1.1fr_1fr] xl:grid-cols-[1fr_min(39.6vw,570px)] xl:gap-0 xl:pt-[90px]">
      <div className="xl:pt-[11px]">
        <SectionBadge>{text.careersBadge}</SectionBadge>
        <Heading className="mt-[18px] max-w-[680px] leading-[1.381] tracking-[-0.029em] text-navy">
          <Lines text={text.careersTitle} />
        </Heading>
        <p className="mt-[9px] max-w-[650px] text-[clamp(16px,1.39vw,20px)] leading-[1.75] text-black/80">
          <Lines text={text.careersText} />
        </p>
        <ul className="mt-[26px] text-[clamp(16px,1.39vw,20px)] leading-10">
          {careerPerks.map((perk, i) => (
            <li key={i} className="flex items-center gap-[15px]">
              <CircleCheckBig aria-hidden className="size-5 shrink-0 text-amber" />
              {perk.text}
            </li>
          ))}
        </ul>
        <Button asChild variant="dark" size="lg" className="mt-[24px] px-[38px]">
          <ContentLink href={links.joinTeam}>{text.careersButton}</ContentLink>
        </Button>
      </div>
      <Image
        src="/images/careers.png"
        alt="Photos of the Urban Space Builders team at work and at events"
        width={570}
        height={756}
        className="mx-auto h-auto w-full max-w-[570px]"
      />
    </section>
  );
}
