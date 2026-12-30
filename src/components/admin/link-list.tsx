import { ChevronRight } from "lucide-react";
import Link from "next/link";

export type LinkListItem = { href: string; title: string; text?: string };

export function LinkList({ items }: { items: LinkListItem[] }) {
  return (
    <ul className="divide-y divide-black/10 overflow-hidden rounded-xl border border-black/10 bg-white">
      {items.map((item) => (
        <li key={item.href}>
          <Link href={item.href} className="flex items-center gap-4 px-5 py-3.5 transition hover:bg-black/[0.03]">
            <span className="min-w-0 grow">
              <span className="block text-[15px] font-medium text-ink">{item.title}</span>
              {item.text && <span className="block text-[13px] text-slate-light">{item.text}</span>}
            </span>
            <ChevronRight aria-hidden className="size-4 shrink-0 text-slate" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
