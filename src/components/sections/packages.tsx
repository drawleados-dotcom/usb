import { BadgeCheck, Check } from "lucide-react";
import { Heading } from "@/components/shared/heading";
import { Lines } from "@/components/shared/lines";
import { SectionBadge } from "@/components/shared/section-badge";
import { getContent } from "@/lib/content/store";

export async function Packages() {
  const { text, package: plan, packageFeatures } = await getContent();
  return (
    <section id="packages" className="frame pt-20 text-center xl:pt-[173px]">
      <SectionBadge>{text.packagesBadge}</SectionBadge>
      <Heading className="mt-[18px] leading-[1.214]">
        <Lines text={text.packagesTitle} />
      </Heading>
      <article className="group metal-gold mx-auto mt-10 max-w-[904px] rounded-[24px] p-[3px] text-left shadow-[0_24px_60px_-20px_rgba(146,94,4,0.45),0_4px_12px_rgba(146,94,4,0.12)] xl:mt-[55px]">
        <div className="relative isolate flex flex-col gap-6 overflow-hidden rounded-t-[21px] px-5 py-7 lg:h-[226px] lg:flex-row lg:justify-between lg:py-0 lg:pr-[47px] lg:pl-[30px]">
          <span aria-hidden className="absolute inset-0 -z-10 mask-l-from-45% mask-l-to-95%">
            <span className="pattern-isometric absolute inset-0 text-[#7a4a00] opacity-25" />
          </span>
          <span
            aria-hidden
            className="absolute inset-y-0 -left-1/3 -z-10 w-1/4 -skew-x-12 bg-linear-to-r from-transparent via-white/60 to-transparent transition-transform duration-1000 ease-out group-hover:translate-x-[600%]"
          />
          <div className="lg:pt-[32px]">
            <span className="-ml-px inline-flex h-[30px] items-center gap-2 rounded-full border border-white/70 bg-linear-to-b from-[#fffbe9] to-[#ffe9a3] shadow-[0_1px_2px_rgba(122,74,0,0.25)] px-[11px] text-[11px] font-bold tracking-[0.04em] uppercase sm:text-[12px]">
              {plan.label}
              <BadgeCheck aria-hidden className="size-5" />
            </span>
            <h3 className="mt-3 font-heading text-[clamp(32px,4.8vw,48px)] leading-none font-bold tracking-[-0.02em] whitespace-nowrap text-[#181c1d]">
              {plan.name}
            </h3>
            <p className="mt-3 max-w-[370px] text-[15px] leading-[21px] text-[#211904]">
              {plan.description}
            </p>
          </div>
          <div className="rounded-2xl border border-white bg-linear-to-br from-white via-[#fffaf0] to-[#fdeec2] px-4 shadow-[inset_0_-1px_0_rgba(146,94,4,0.15),0_10px_24px_-8px_rgba(122,74,0,0.4)] py-6 lg:mt-[42px] lg:h-[142px] lg:w-[369px] lg:py-0 lg:pt-[31px]">
            <p className="flex flex-wrap items-baseline gap-x-3 gap-y-2 whitespace-nowrap">
              <span>
                <span className="text-[44px] leading-none font-bold tracking-[-0.02em] text-[#181c1d] sm:text-[56px]">{plan.price}</span>
                <span className="ml-[3px] text-[13px] text-[#44464d]">{plan.unit}</span>
              </span>
              {plan.oldPrice && <del className="text-[20px] leading-none font-bold sm:text-[25px]">{plan.oldPrice}</del>}
            </p>
            <p className="mt-[13px] text-[11px] leading-4 font-bold tracking-[0.08em] text-[#514a39] sm:text-[12px]">
              {plan.note}
            </p>
          </div>
        </div>
        <div className="relative isolate overflow-hidden rounded-b-[21px] bg-linear-to-b from-white to-[#fff6dc]">
          <span aria-hidden className="absolute inset-0 -z-10 mask-t-from-0% mask-t-to-90%">
            <span className="pattern-isometric absolute inset-0 text-[#b87a08] opacity-15" />
          </span>
          <ul className="grid gap-y-6 px-5 py-8 md:grid-cols-2 lg:min-h-[283px] lg:pb-9 lg:grid-cols-[439px_1fr] lg:content-start lg:gap-y-9 lg:py-0 lg:pt-[32px] lg:pr-0 lg:pl-[28px]">
            {packageFeatures.map((feature, i) => (
              <li key={i} className="flex gap-[9px]">
                <span aria-hidden className="metal-gold flex size-[22px] shrink-0 items-center justify-center rounded-full text-[#181c1d] shadow-[0_1px_3px_rgba(122,74,0,0.4)]">
                  <Check className="size-3.5" strokeWidth={3} />
                </span>
                <div>
                  <h4 className="text-[15px] leading-5 font-semibold">{feature.title}</h4>
                  <p className="mt-1 text-[13px] leading-[18px] tracking-[0.01em]">{feature.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </article>
    </section>
  );
}
