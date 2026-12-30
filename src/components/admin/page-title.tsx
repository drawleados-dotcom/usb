import { ArrowLeft, ExternalLink } from "lucide-react";
import Link from "next/link";
import { secondaryButton } from "./form";

type PageTitleProps = {
  title: string;
  text?: string;
  back?: { href: string; label: string };
  /** Address of the matching part of the website. */
  view?: string;
  children?: React.ReactNode;
};

export function PageTitle({ title, text, back, view, children }: PageTitleProps) {
  return (
    <header className="mb-7">
      {back && (
        <Link href={back.href} className="mb-3 inline-flex min-h-8 items-center gap-1.5 text-[14px] text-slate hover:underline">
          <ArrowLeft className="size-4" />
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-[26px] leading-tight font-semibold text-navy">{title}</h1>
          {text && <p className="mt-2 max-w-[70ch] text-[15px] leading-6 text-slate">{text}</p>}
        </div>
        {(view || children) && (
          <div className="flex flex-wrap gap-2">
            {view && (
              <a href={view} target="_blank" className={secondaryButton}>
                <ExternalLink className="size-4" />
                View
              </a>
            )}
            {children}
          </div>
        )}
      </div>
    </header>
  );
}
