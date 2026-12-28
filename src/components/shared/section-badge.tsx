import { cn } from "@/lib/utils";

export function SectionBadge({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-[30px] items-center gap-[9px] rounded-full border border-cream-border/80 bg-cream px-3 text-[11px] font-semibold tracking-[0.04em] text-[#202020] uppercase sm:text-[12px]",
        className,
      )}
    >
      <span aria-hidden className="size-2 shrink-0 rounded-full bg-amber-dot" />
      {children}
    </span>
  );
}
