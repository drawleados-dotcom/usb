import Image from "next/image";
import { ContentLink } from "@/components/shared/content-link";
import { Heading } from "@/components/shared/heading";
import { Lines } from "@/components/shared/lines";
import { SectionBadge } from "@/components/shared/section-badge";
import { Button } from "@/components/ui/button";
import { getContent } from "@/lib/content/store";

export async function About() {
  const { text, links } = await getContent();
  return (
    <section id="about" className="relative pb-[56vw] text-center md:h-[max(620px,56.32vw)] md:pb-0 xl:h-[max(811px,56.32vw)]">
      <Image
        src="/images/about-skyline.jpg"
        alt="Watercolour sketch of a street of modern Chennai homes"
        fill
        sizes="100vw"
        className="object-contain object-bottom md:object-cover"
      />
      <div className="frame relative pt-[17px]">
        <SectionBadge className="h-7">{text.aboutBadge}</SectionBadge>
        <Heading className="mx-auto mt-[10px] max-w-[760px] tracking-[-0.026em] text-navy">
          <Lines text={text.aboutTitle} />
        </Heading>
        <p className="mx-auto mt-[24px] max-w-[1000px] text-[clamp(15px,1.25vw,18px)] leading-[1.556] text-slate">
          <Lines text={text.aboutText} />
        </p>
        <Button asChild className="mt-[29px]">
          <ContentLink href={links.projects}>View Project</ContentLink>
        </Button>
      </div>
    </section>
  );
}
