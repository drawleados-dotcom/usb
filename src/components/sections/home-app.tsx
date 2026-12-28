import Image from "next/image";
import { Heading } from "@/components/shared/heading";
import { Lines } from "@/components/shared/lines";
import { SectionBadge } from "@/components/shared/section-badge";
import { getContent } from "@/lib/content/store";
import { cn } from "@/lib/utils";

export async function HomeApp() {
  const { text, appFeatures } = await getContent();
  return (
    <section aria-labelledby="app-title" className="relative overflow-hidden xl:h-[812px]">
      <Image src="/images/app-bg.jpg" alt="" fill sizes="100vw" className="object-cover" />
      <div className="relative mx-auto grid max-w-[1440px] items-center gap-10 px-5 py-14 md:grid-cols-2 md:px-14 xl:block xl:h-full xl:p-0">
        <div className="xl:absolute xl:top-[181px] xl:left-[3.96%] xl:w-[min(38.6vw,556px)]">
          <SectionBadge className="h-7 bg-[#ffe98f]">{text.appBadge}</SectionBadge>
          <Heading className="mt-[13px] leading-[1.214] font-medium">
            <span id="app-title">
              <Lines text={text.appTitle} />
              <span className="block font-semibold text-amber">{text.appHighlight}</span>
            </span>
          </Heading>
          <p className="mt-[18px] text-[clamp(16px,1.39vw,20px)] leading-[1.6] tracking-[-0.01em]">
            <Lines text={text.appText} />
          </p>
        </div>
        <Image
          src="/images/app-phone.png"
          alt="Hand holding a phone showing the My Home app dashboard"
          width={446}
          height={658}
          className="mx-auto h-auto w-[300px] md:row-span-2 md:w-full md:max-w-[446px] xl:absolute xl:top-16 xl:left-[37%] xl:w-[min(31vw,446px)]"
        />
        <ul className="grid gap-[22px] xl:absolute xl:top-40 xl:right-[clamp(76px,calc(76px+(100vw-1280px)*0.4375),146px)] xl:w-[327px]">
          {appFeatures.map((feature, i) => (
            <li key={i} className="flex h-[63px] overflow-hidden rounded-lg bg-white">
              <Image src={`/images/app-icon-${i + 1}.png`} alt="" width={68} height={63} className="h-full w-[68px] shrink-0" />
              <span className="flex flex-col justify-center gap-0.5 pl-[14px]">
                <strong className={cn("leading-6 font-semibold tracking-[-0.02em]", i < 2 ? "text-[20px]" : "text-[18px]")}>{feature.title}</strong>
                <span className="text-[12px] leading-5 tracking-[-0.02em] text-black/70">{feature.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
