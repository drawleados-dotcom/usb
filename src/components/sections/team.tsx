import Image from "next/image";
import { ContentLink } from "@/components/shared/content-link";
import { Heading, Lead } from "@/components/shared/heading";
import { Lines } from "@/components/shared/lines";
import { SectionBadge } from "@/components/shared/section-badge";
import { Button } from "@/components/ui/button";
import { getContent } from "@/lib/content/store";

/** Photo widths in px at the 1440px design size. */
const rowSpans = [
  [233, 498, 303, 233],
  [476, 239, 570],
];

export async function Team() {
  const { text, team, links } = await getContent();
  const rows = [team.slice(0, 4), team.slice(4)];

  return (
    <section id="team" className="frame pt-16 text-center xl:pt-[116px]">
      <SectionBadge>{text.teamBadge}</SectionBadge>
      <Heading className="mt-[14px] text-black/80">
        <Lines text={text.teamTitle} />
      </Heading>
      <Lead className="mx-auto mt-[13px] max-w-[800px]">
        <Lines text={text.teamText} />
      </Lead>
      <div className="mt-8 grid gap-3 md:gap-[23px]">
        {rows.map((row, i) => (
          <div key={i} className="flex flex-wrap gap-3 md:flex-nowrap md:gap-[19px]">
            {row.map((photo, j) => (
              <div
                key={j}
                style={{ "--span": rowSpans[i][j] } as React.CSSProperties}
                className="relative h-[180px] min-w-[40%] flex-[var(--span)_1_0] overflow-hidden rounded-lg md:h-[22.15vw] md:max-h-[319px] md:min-w-0"
              >
                <Image src={photo.image} alt={photo.alt} fill sizes={`(min-width: 768px) ${rowSpans[i][j]}px, 100vw`} className="object-cover" />
              </div>
            ))}
          </div>
        ))}
      </div>
      <Button asChild size="lg" className="mt-10 px-[30px] xl:mt-14">
        <ContentLink href={links.teamMoments}>See More Team Moments</ContentLink>
      </Button>
    </section>
  );
}
