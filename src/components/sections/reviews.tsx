import Image from "next/image";
import { StarIcon } from "@/components/shared/icons";
import { Lines } from "@/components/shared/lines";
import { SectionBadge } from "@/components/shared/section-badge";
import type { Content } from "@/lib/content/defaults";
import { getContent } from "@/lib/content/store";
import { getGoogleStatus } from "@/lib/google-reviews";
import { GoogleReviews } from "./google-reviews";
import { ReviewRow, reviewCardClass } from "./review-row";

/** Reviews typed in the admin panel. They carry no Google branding because they don't come from Google. */
function SavedReviewCard({ review }: { review: Content["reviews"][number] }) {
  return (
    <figure className={reviewCardClass}>
      <figcaption className="flex items-center gap-4">
        <Image src={review.image} alt="" width={40} height={40} className="size-10 rounded-full object-cover" />
        <span>
          <span className="block text-[16px] leading-5 font-semibold text-ink">{review.name}</span>
          <span className="mt-1 block text-[12px] leading-5 text-[#6b6b6b]">{review.date}</span>
        </span>
      </figcaption>
      <div role="img" aria-label={`${review.rating} out of 5 stars`} className="mt-3.5 flex gap-2 text-star">
        {[1, 2, 3, 4, 5].map((n) => (
          <StarIcon key={n} filled={n <= review.rating} className="size-5" />
        ))}
      </div>
      <blockquote className="mt-3 text-[15px] leading-5 text-ink">{review.text}</blockquote>
    </figure>
  );
}

export async function Reviews() {
  const [{ text, reviews }, google] = await Promise.all([getContent(), getGoogleStatus()]);
  return (
    <section id="reviews" className="pt-20 text-center xl:pt-[134px]">
      <div className="frame">
        <SectionBadge>{text.reviewsBadge}</SectionBadge>
        <h2 className="mt-3 text-[clamp(28px,3.34vw,48px)] leading-[1.167] font-medium">
          <Lines text={text.reviewsTitle} always />
        </h2>
      </div>
      {google.live ? (
        <GoogleReviews fallbackUrl={google.url} button={text.reviewsButton} />
      ) : (
        <div className="mt-6 grid gap-10 overflow-hidden py-7 md:gap-[66px]">
          <ReviewRow items={reviews} render={(review, key) => <SavedReviewCard key={key} review={review} />} />
          <ReviewRow reverse items={reviews} render={(review, key) => <SavedReviewCard key={key} review={review} />} />
        </div>
      )}
    </section>
  );
}
