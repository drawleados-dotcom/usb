import Image from "next/image";
import { getContent } from "@/lib/content/store";

export async function ProjectStats() {
  const { projectStats } = await getContent();
  return (
    <section aria-label="Project numbers" className="relative md:h-[391px]">
      <Image src="/images/stats-bricks.jpg" alt="" fill sizes="100vw" className="object-cover" />
      <dl className="relative mx-auto grid max-w-[1251px] gap-y-8 py-14 text-center font-heading text-black/90 sm:grid-cols-3 md:pt-[97px] md:pb-0 xl:-left-[9px]">
        {projectStats.map((stat, i) => (
          <div key={i} className="flex flex-col-reverse">
            <dt className="text-[clamp(17px,1.67vw,24px)] leading-[29px] font-medium tracking-[-0.042em]">{stat.label}</dt>
            <dd className="text-[clamp(44px,4.45vw,64px)] leading-none font-semibold tracking-[-0.049em]">{stat.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
