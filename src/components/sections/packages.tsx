import { BadgeCheck, CircleCheck } from "lucide-react";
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
      <article className="mx-auto mt-10 max-w-[900px] overflow-hidden rounded-xl border-2 border-amber text-left xl:mt-[55px]">
        <div className="flex flex-col gap-6 bg-amber px-5 py-7 lg:h-[202px] lg:flex-row lg:justify-between lg:py-0 lg:pr-[47px] lg:pl-[30px]">
          <div className="lg:pt-[27px]">
            <span className="-ml-px inline-flex h-[30px] items-center gap-2 rounded-full border border-cream-border/80 bg-[#ffefad] px-[11px] text-[11px] font-bold tracking-[0.04em] uppercase sm:text-[12px]">
              {plan.label}
              <BadgeCheck aria-hidden className="size-5" />
            </span>
            <h3 className="mt-2 font-heading text-[clamp(32px,4.8vw,48px)] leading-none font-bold tracking-[-0.02em] whitespace-nowrap text-[#181c1d]">
              {plan.name}
            </h3>
            <p className="mt-3 max-w-[370px] text-[15px] leading-[21px] text-[#211904]">
              {plan.description}
            </p>
          </div>
          <div className="rounded-2xl bg-white/70 px-4 py-6 lg:mt-[35px] lg:h-[142px] lg:w-[369px] lg:py-0 lg:pt-[31px]">
            <p className="flex items-baseline whitespace-nowrap">
              <span className="text-[44px] leading-none font-bold tracking-[-0.02em] text-[#181c1d] sm:text-[56px]">{plan.price}</span>
              <span className="ml-[3px] text-[13px] text-[#44464d]">{plan.unit}</span>
              {plan.oldPrice && (
                <del className="ml-3 translate-y-1 text-[20px] font-bold sm:text-[25px]">{plan.oldPrice}</del>
              )}
            </p>
            <p className="mt-[13px] text-[11px] leading-4 font-bold tracking-[0.08em] text-[#514a39] sm:text-[12px]">
              {plan.note}
            </p>
          </div>
        </div>
        <ul className="grid gap-y-6 bg-gradient-to-b from-[#fffcf5] to-[#fff9e8] px-5 py-8 md:grid-cols-2 lg:min-h-[283px] lg:pb-9 lg:grid-cols-[439px_1fr] lg:content-start lg:gap-y-9 lg:py-0 lg:pt-[32px] lg:pr-0 lg:pl-[28px]">
          {packageFeatures.map((feature, i) => (
            <li key={i} className="flex gap-[9px]">
              <CircleCheck aria-hidden className="size-5 shrink-0" />
              <div>
                <h4 className="text-[15px] leading-5 font-semibold">{feature.title}</h4>
                <p className="mt-1 text-[13px] leading-[18px] tracking-[0.01em]">{feature.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </article>
    </section>
  );
}
