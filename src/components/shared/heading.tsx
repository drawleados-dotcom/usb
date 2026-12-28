import { cn } from "@/lib/utils";

type HeadingProps = { as?: "h1" | "h2"; children: React.ReactNode; className?: string };

export function Heading({ as: Tag = "h2", children, className }: HeadingProps) {
  return (
    <Tag
      className={cn(
        "font-heading text-[clamp(26px,2.92vw,42px)] leading-[1.143] font-semibold tracking-[-0.012em] text-balance xl:text-wrap",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

export function Lead({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn("text-[clamp(16px,1.67vw,24px)] leading-[1.458] font-light tracking-[-0.008em] text-pretty text-black/80", className)}>{children}</p>
  );
}
