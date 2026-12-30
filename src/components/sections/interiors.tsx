import Image from "next/image";
import { ContentLink } from "@/components/shared/content-link";
import { Heading, Lead } from "@/components/shared/heading";
import { Lines } from "@/components/shared/lines";
import { SectionBadge } from "@/components/shared/section-badge";
import { WhatsAppButton } from "@/components/shared/whatsapp-button";
import { Button } from "@/components/ui/button";
import type { Content } from "@/lib/content/defaults";
import { getContent } from "@/lib/content/store";
import { cn } from "@/lib/utils";

function Photo({ photo, className }: { photo: Content["interiors"][number]; className?: string }) {
  return (
    <div className={cn("relative overflow-hidden rounded-3xl md:rounded-[40px]", className)}>
      <Image src={photo.image} alt={photo.alt} fill sizes="(min-width: 768px) 60vw, 100vw" className="scale-[1.01] object-cover" />
    </div>
  );
}

export async function Interiors() {
  const { text, interiors, links } = await getContent();
  return (
    <section id="interiors" className="pt-16 text-center xl:pt-[148px]">
      <div className="frame">
        <SectionBadge>{text.interiorsBadge}</SectionBadge>
        <Heading className="mx-auto mt-[14px] max-w-[1100px] tracking-[-0.03em] text-navy">
          <Lines text={text.interiorsTitle} />
        </Heading>
        <Lead className="mx-auto mt-[14px] max-w-[960px]">
          <Lines text={text.interiorsText} />
        </Lead>
      </div>
      <div className="mx-auto mt-10 grid max-w-[1257px] gap-5 px-5 md:grid-cols-[604fr_541fr] md:gap-x-[clamp(24px,5vw,72px)] md:gap-y-[39px] xl:mt-[64px]">
        <Photo photo={interiors[0]} className="aspect-[1217/685] md:col-span-2 md:rounded-[60px]" />
        <div className="grid gap-5 md:gap-[50px]">
          <Photo photo={interiors[1]} className="aspect-[604/448]" />
          <Photo photo={interiors[2]} className="aspect-[604/448]" />
        </div>
        <Photo photo={interiors[3]} className="aspect-[541/941] md:aspect-auto md:h-[calc(100%-5px)]" />
      </div>
      <div className="mt-10 flex flex-wrap items-center justify-center gap-4 px-5 md:gap-7 xl:mt-[83px] xl:pl-[128px]">
        <Button asChild variant="muted" className="h-[45px] px-[19px]">
          <ContentLink href={links.interiors}>{text.interiorsButton}</ContentLink>
        </Button>
        <WhatsAppButton href={links.consultation} className="h-12 gap-3 px-[19px]">{text.interiorsButton2}</WhatsAppButton>
      </div>
    </section>
  );
}
