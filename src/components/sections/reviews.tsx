import Image from "next/image";
import { GoogleIcon, StarIcon } from "@/components/shared/icons";
import { Lines } from "@/components/shared/lines";
import { SectionBadge } from "@/components/shared/section-badge";
import type { Content } from "@/lib/content/defaults";
import { getContent } from "@/lib/content/store";
import { cn } from "@/lib/utils";

type Review = Content["reviews"][number];

function ReviewCard({ review }: { review: Review }) {
  return (
    <figure className="relative h-[248px] w-[371px] shrink-0 rounded-2xl border border-review-border/50 bg-[linear-gradient(135deg,#faedc3_0%,#fff_24%,#fff_70%,#fffdec_100%)] px-6 pt-6 text-left shadow-[0_6px_10px_rgba(0,0,0,0.16)]">
      <figcaption className="flex items-center gap-4">
        <Image src={review.image} alt="" width={40} height={40} className="rounded-full" />
        <span>
          <span className="block text-[16px] leading-5 font-semibold text-ink">{review.name}</span>
          <span className="mt-1 block text-[12px] leading-5 text-[#808080]">{review.date}</span>
        </span>
        <GoogleIcon className="mr-[2px] ml-auto size-5" />
      </figcaption>
      <div role="img" aria-label={`${review.rating} out of 5 stars`} className="mt-4 flex gap-2 text-star">
        {[1, 2, 3, 4, 5].map((n) => (
          <StarIcon key={n} filled={n <= review.rating} className="size-5" />
        ))}
      </div>
      <blockquote className="-mr-[6px] mt-[18px] text-[16px] leading-5 text-ink">{review.text}</blockquote>
    </figure>
  );
}

function ReviewRow({ reviews, reverse }: { reviews: Review[]; reverse?: boolean }) {
  return (
    <div
      style={{ animationDuration: `${reviews.length * 12.5}s` }}
      className={cn(
        "flex w-max hover:[animation-play-state:paused]",
        reverse ? "ml-[-91.5px] animate-marquee-reverse" : "ml-[-24.5px] animate-marquee",
      )}
    >
      {[0, 1, 2, 3].map((copy) => (
        <div key={copy} aria-hidden={copy > 0} className="flex gap-7 pr-7">
          {reviews.map((review, i) => (
            <ReviewCard key={i} review={review} />
          ))}
        </div>
      ))}
    </div>
  );
}

export async function Reviews() {
  const { text, reviews } = await getContent();
  // A row needs at least four cards to fill the screen while it scrolls.
  const row = Array.from({ length: Math.ceil(4 / reviews.length) }, () => reviews).flat();

  return (
    <section className="pt-20 text-center xl:pt-[134px]">
      <div className="frame">
        <SectionBadge>{text.reviewsBadge}</SectionBadge>
        <h2 className="mt-3 text-[clamp(28px,3.34vw,48px)] leading-[1.167] font-medium">
          <Lines text={text.reviewsTitle} always />
        </h2>
      </div>
      <div className="mt-6 grid gap-10 overflow-hidden py-7 md:gap-[66px]">
        <ReviewRow reviews={row} />
        <ReviewRow reviews={row} reverse />
      </div>
    </section>
  );
}
