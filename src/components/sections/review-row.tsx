import { cn } from "@/lib/utils";

/** Scrolls its cards sideways forever. Repeats short lists so the row always fills the screen. */
export function ReviewRow<T>({
  items,
  reverse,
  render,
}: {
  items: T[];
  reverse?: boolean;
  /** `copy` is true for repeats, which screen readers and the keyboard should skip. */
  render: (item: T, key: number, copy: boolean) => React.ReactNode;
}) {
  const repeats = Math.ceil(4 / items.length);
  const row = Array.from({ length: repeats }, () => items).flat();
  return (
    <div
      style={{ animationDuration: `${row.length * 12.5}s` }}
      className={cn(
        "flex w-max focus-within:[animation-play-state:paused] hover:[animation-play-state:paused]",
        reverse ? "ml-[-91.5px] animate-marquee-reverse" : "ml-[-24.5px] animate-marquee",
      )}
    >
      {[0, 1, 2, 3].map((set) => (
        <div key={set} aria-hidden={set > 0} className="flex gap-7 pr-7">
          {row.map((item, i) => render(item, i, set > 0 || i >= items.length))}
        </div>
      ))}
    </div>
  );
}

export const reviewCardClass =
  "relative flex h-[248px] w-[371px] shrink-0 flex-col rounded-2xl border border-review-border/50 bg-[linear-gradient(135deg,#faedc3_0%,#fff_24%,#fff_70%,#fffdec_100%)] px-6 pt-6 pb-5 text-left shadow-[0_6px_10px_rgba(0,0,0,0.16)]";
