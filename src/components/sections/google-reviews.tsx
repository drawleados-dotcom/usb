"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { StarIcon } from "@/components/shared/icons";
import type { GoogleReview, GoogleReviews as Data } from "@/lib/google-reviews";
import { ReviewRow, reviewCardClass } from "./review-row";

/** Google asks for its name in this exact style next to its content. */
const GoogleMaps = () => (
  <span translate="no" className="text-[13px] font-normal tracking-normal whitespace-nowrap text-[#5e5e5e]">
    Google Maps
  </span>
);

function Stars({ rating }: { rating: number }) {
  return (
    <span role="img" aria-label={`${rating} out of 5 stars`} className="flex gap-1.5 text-star">
      {[1, 2, 3, 4, 5].map((n) => (
        <StarIcon key={n} filled={n <= Math.round(rating)} className="size-5" />
      ))}
    </span>
  );
}

function Card({ review, copy }: { review: GoogleReview; copy: boolean }) {
  const link = { target: "_blank", rel: "noopener noreferrer", tabIndex: copy ? -1 : undefined };
  return (
    <figure className={reviewCardClass}>
      <figcaption className="flex items-center gap-4">
        {review.photo && (
          <Image src={review.photo} alt="" width={40} height={40} unoptimized referrerPolicy="no-referrer" className="size-10 rounded-full" />
        )}
        <span className="min-w-0">
          <a href={review.authorUrl ?? review.url} {...link} className="block truncate text-[16px] leading-5 font-semibold text-ink hover:underline">
            {review.author}
          </a>
          <span className="mt-1 block text-[12px] leading-5 text-[#6b6b6b]">{review.when}</span>
        </span>
      </figcaption>
      <div className="mt-3.5">
        <Stars rating={review.rating} />
      </div>
      <blockquote className="mt-3 line-clamp-4 text-[15px] leading-[21px] text-ink">{review.text}</blockquote>
      <p className="mt-auto flex items-center justify-between pt-2">
        <GoogleMaps />
        <a href={review.url} {...link} className="text-[13px] font-medium text-navy underline underline-offset-2">
          Read full review
        </a>
      </p>
    </figure>
  );
}

export function GoogleReviews({ fallbackUrl, button }: { fallbackUrl: string; button: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [data, setData] = useState<Data | null>(null);
  const [failed, setFailed] = useState(false);

  // Ask Google only when the visitor gets near this section.
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        fetch("/api/google-reviews")
          .then((response) => (response.ok ? response.json() : Promise.reject()))
          .then(setData)
          .catch(() => setFailed(true));
      },
      { rootMargin: "600px" },
    );
    observer.observe(root.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={root}>
      <div className="mt-5 flex min-h-11 flex-wrap items-center justify-center gap-x-4 gap-y-2 px-5">
        {data && (
          <p className="flex flex-wrap items-center justify-center gap-x-2.5 text-[16px] text-slate">
            <strong className="text-[22px] font-semibold text-navy">{data.rating.toFixed(1)}</strong>
            <Stars rating={data.rating} />
            <span className="whitespace-nowrap">{data.total.toLocaleString("en-IN")} reviews</span>
            <GoogleMaps />
          </p>
        )}
        <a
          href={data?.url ?? fallbackUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 items-center rounded-full border border-black/15 bg-white px-5 text-[15px] font-medium text-ink transition hover:bg-black/5"
        >
          {button}
        </a>
      </div>
      {!failed && (
        <div aria-busy={!data} className="mt-2 grid min-h-[592px] gap-10 overflow-hidden py-7 md:min-h-[618px] md:gap-[66px]">
          {data ? (
            <>
              <ReviewRow items={data.reviews} render={(review, key, copy) => <Card key={key} review={review} copy={copy} />} />
              <div aria-hidden>
                <ReviewRow reverse items={[...data.reviews.slice(2), ...data.reviews.slice(0, 2)]} render={(review, key) => <Card key={key} review={review} copy />} />
              </div>
            </>
          ) : (
            <p className="self-center text-[15px] text-slate">Loading reviews from Google…</p>
          )}
        </div>
      )}
      {data && <p className="text-[13px] text-[#6b6b6b]">Showing the reviews Google ranks as most relevant.</p>}
    </div>
  );
}
