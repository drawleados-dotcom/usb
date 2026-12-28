import Image from "next/image";

export function ChennaiBanner() {
  return (
    <section className="mx-auto max-w-[1094px] px-5 py-12 md:pt-[68px]">
      <h2 className="sr-only">Best Building Contractors in Chennai</h2>
      <Image
        src="/images/chennai-banner.jpg"
        alt="Illustration of Chennai landmarks on a yellow stamp"
        width={1054}
        height={619}
        sizes="(min-width: 1094px) 1054px, 100vw"
        className="h-auto w-full"
      />
    </section>
  );
}
