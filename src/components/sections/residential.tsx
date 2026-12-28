import Image from "next/image";
import { Heading } from "@/components/shared/heading";
import { Lines } from "@/components/shared/lines";
import { getContent } from "@/lib/content/store";

export async function Residential() {
  const { text, companyStats } = await getContent();
  return (
    <section id="residential" className="relative xl:h-[614px]">
      <Image src="/images/residential-bg.jpg" alt="" fill sizes="100vw" className="object-fill" />
      <div className="frame relative flex flex-col gap-10 py-14 lg:flex-row lg:items-center xl:block xl:h-full xl:py-0">
        <div className="lg:flex-1 xl:pt-[97px]">
          <Heading className="leading-[1.214] font-normal tracking-[0.007em] text-black/70 xl:max-w-[760px]">
            <strong className="font-semibold text-[#161616]">{text.residentialTitleBold}</strong>{" "}
            <Lines text={text.residentialTitle} />
          </Heading>
          <p className="mt-5 max-w-[800px] xl:max-w-[min(55.5vw,800px)] text-[clamp(16px,1.39vw,20px)] leading-[1.7] text-slate xl:pl-1">
            <Lines text={text.residentialText} />
          </p>
          <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-6 sm:flex sm:gap-0 xl:mt-11">
            {companyStats.map((stat, i) => (
              <div
                key={i}
                className="flex flex-col-reverse sm:border-l sm:border-black/15 sm:px-[25px] sm:first:border-0 sm:first:pl-0"
              >
                <dt className="mt-[5px] text-[clamp(14px,1.39vw,20px)] leading-6 font-medium tracking-[-0.03em] whitespace-nowrap">{stat.label}</dt>
                <dd className="text-[clamp(28px,2.57vw,37px)] leading-none font-medium tracking-[-0.03em]">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <Image
          src="/images/residential-house.png"
          alt="House shown half as an architect's sketch and half finished"
          width={507}
          height={565}
          className="mx-auto h-auto w-full max-w-[507px] lg:w-[38%] xl:absolute xl:top-[22px] xl:right-[2.64%] xl:w-[min(35.2vw,507px)]"
        />
      </div>
    </section>
  );
}
