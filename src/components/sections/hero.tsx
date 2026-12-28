import Image from "next/image";
import { ContentLink } from "@/components/shared/content-link";
import { Heading } from "@/components/shared/heading";
import { CheckDisc } from "@/components/shared/icons";
import { Lines } from "@/components/shared/lines";
import { SectionBadge } from "@/components/shared/section-badge";
import { Button } from "@/components/ui/button";
import { getContent } from "@/lib/content/store";

export async function Hero() {
  const { text, heroPoints, links } = await getContent();
  return (
    <section id="home" className="relative lg:-mt-[63px] lg:h-[max(560px,47.36vw)] xl:h-[max(682px,47.36vw)]">
      <div className="relative h-[300px] md:h-[420px] lg:absolute lg:inset-0 lg:h-auto">
        <Image
          src="/images/hero.jpg"
          alt="Modern three-storey home at sunset"
          fill
          preload
          sizes="(min-width: 1024px) 100vw, 1200px"
          className="object-cover object-[88%_100%] lg:object-top"
        />
      </div>
      <div className="frame relative py-8 lg:pt-[110px] xl:pt-[126px]">
        <SectionBadge className="h-[31px] bg-[#fff6d0] sm:text-[14px]">{text.heroBadge}</SectionBadge>
        <Heading as="h1" className="mt-[13px] leading-[1.333] tracking-[-0.041em] lg:max-w-[52%] xl:max-w-[720px]">
          <Lines text={text.heroTitle} />
        </Heading>
        <ul className="mt-6 flex flex-wrap gap-x-7 gap-y-4 xl:grid xl:grid-cols-[177px_187px_auto] xl:justify-start xl:gap-x-0">
          {heroPoints.map(({ line1, line2 }, i) => (
            <li key={i} className="flex items-center gap-[11px] text-[16px] leading-[26px] text-black/80 xl:text-[18px]">
              <CheckDisc className="size-[22px] shrink-0 text-black" />
              <span>
                {line1}
                <br />
                {line2}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap gap-3 sm:gap-[23px] xl:mt-12">
          <Button asChild variant="hero" size="md">
            <ContentLink href={links.consultation}>Book a Consultation</ContentLink>
          </Button>
          <Button asChild variant="light" size="md" className="px-[52px] max-lg:border max-lg:border-black/10">
            <ContentLink href={links.knowMore}>Know More</ContentLink>
          </Button>
        </div>
      </div>
    </section>
  );
}
