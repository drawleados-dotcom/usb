import Image from "next/image";
import { getContent } from "@/lib/content/store";

export async function ChennaiBanner() {
  const { text } = await getContent();
  return (
    <section className="mx-auto max-w-[1094px] px-5 py-12 md:pt-[68px]">
      <h2 className="sr-only">{text.bannerTitle}</h2>
      <Image
        src={text.bannerImage}
        alt={text.bannerImageAlt}
        width={1054}
        height={619}
        sizes="(min-width: 1094px) 1054px, 100vw"
        className="h-auto w-full"
      />
    </section>
  );
}
