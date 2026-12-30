"use client";

import { Menu, X } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { ContentLink } from "@/components/shared/content-link";
import type { Content } from "@/lib/content/defaults";
import { pageHref } from "@/lib/content/page-href";
import { cn } from "@/lib/utils";

/** Left gaps between nav items, measured on the 1440px design. */
const wide = "ml-[clamp(60px,calc(60px+(100vw-1280px)*0.2125),94px)]";
const regular = "ml-[clamp(26px,calc(26px+(100vw-1280px)*0.082),39px)]";
const loose = "ml-[clamp(38px,calc(38px+(100vw-1280px)*0.094),53px)]";
const gaps = [wide, regular, regular, loose, loose, loose, regular, regular];

type SiteHeaderProps = { header: Content["header"]; nav: Content["nav"]; contact: string; path: string };

export function SiteHeader({ header, nav, contact, path }: SiteHeaderProps) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const isHome = path === "/";
  const resolve = (href: string) => pageHref(href, path);
  const isCurrent = (href: string, index: number) => (isHome ? index === 0 : href === path);

  return (
    <header className="sticky top-0 z-50 bg-white shadow-[0_2px_6px_rgba(0,0,0,0.2)]">
      <div className="mx-auto flex h-[63px] max-w-[1440px] items-center px-5 xl:pr-[clamp(40px,calc(40px+(100vw-1280px)*0.32),91px)] xl:pl-[62px]">
        <a href={resolve("#home")} onClick={close} className="shrink-0">
          <Image src={header.logo} alt={header.logoAlt} width={57} height={40} loading="eager" className="h-10 w-auto max-w-[140px] object-contain" />
        </a>

        <nav aria-label="Main" className="hidden items-center xl:flex">
          {nav.map((item, i) => (
            <ContentLink
              key={i}
              href={resolve(item.href)}
              aria-current={isCurrent(item.href, i) ? "page" : undefined}
              className={cn(
                "text-[14px] whitespace-nowrap transition-colors hover:text-amber-dot",
                isCurrent(item.href, i) ? "font-semibold" : "font-medium",
                gaps[i],
              )}
            >
              {item.label}
            </ContentLink>
          ))}
        </nav>

        <ContentLink
          href={resolve(contact)}
          onClick={close}
          className="ml-auto flex h-9 shrink-0 items-center whitespace-nowrap rounded-full bg-brand px-[26px] text-[14px] font-medium transition hover:brightness-95"
        >
          {header.button}
        </ContentLink>
        <button
          type="button"
          className="ml-3 flex size-10 items-center justify-center xl:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {open && (
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          className="absolute inset-x-0 top-full max-h-[calc(100dvh-63px)] overflow-y-auto border-t border-black/5 bg-white px-5 py-2 shadow-lg xl:hidden"
        >
          {nav.map((item, i) => (
            <ContentLink key={i} href={resolve(item.href)} onClick={close} className="block py-3 text-[15px] font-medium">
              {item.label}
            </ContentLink>
          ))}
        </nav>
      )}
    </header>
  );
}
