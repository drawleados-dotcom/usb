import Image from "next/image";
import { Heading, Lead } from "@/components/shared/heading";
import { Lines } from "@/components/shared/lines";
import { SectionBadge } from "@/components/shared/section-badge";
import { getContent } from "@/lib/content/store";

export async function WhyUs() {
  const { text, reasons } = await getContent();
  return (
    <section id="why" className="pt-16 text-center xl:pt-[98px]">
      <div className="frame">
        <SectionBadge>{text.whyBadge}</SectionBadge>
        <Heading className="mt-[18px] text-black/80 xl:mt-[27px]">
          <Lines text={text.whyTitle} />
        </Heading>
        <Lead className="mx-auto mt-[13px] max-w-[1070px]">
          <Lines text={text.whyText} />
        </Lead>
      </div>
      <div className="mt-8 bg-[linear-gradient(#fff,#fef5e0_14%,#fdecc1_28%,#fddf92_48%,#fcd164_69%,#fbc94f_78%,#fde7b0_90%,#fff)] pt-[30px] pb-[60px] xl:mt-[71px]">
        <ul className="frame grid gap-5 text-left text-white sm:grid-cols-2 xl:h-[490px] xl:grid-cols-4 xl:gap-[38px]">
          {reasons.map((item, i) => (
            <li
              key={i}
              className="relative flex aspect-[302/405] max-w-full flex-col justify-end overflow-hidden rounded-2xl px-[19px] pb-5 xl:aspect-auto xl:h-[405px] xl:even:mt-[85px]"
            >
              <Image src={item.image} alt="" fill sizes="(min-width: 1280px) 302px, (min-width: 640px) 50vw, 100vw" className="object-cover" />
              <h3 className="relative font-heading text-[20px] leading-6 font-semibold tracking-[-0.02em] xl:whitespace-nowrap">
                <span className="text-amber">{item.accent}</span> {item.title}
              </h3>
              <p className="relative mt-1 max-w-[235px] text-[12px] leading-4 italic">{item.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
