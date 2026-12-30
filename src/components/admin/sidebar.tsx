"use client";

import {
  Calculator, ExternalLink, FileText, FormInput, Images, Inbox, LayoutDashboard, LogOut, Menu, Newspaper, PanelTop, Search, Settings, Star, Waypoints, X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { logout } from "@/lib/auth/actions";
import { cn } from "@/lib/utils";

const items = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/leads", label: "Leads", icon: Inbox },
  { href: "/admin/calculations", label: "Calculations", icon: Calculator },
  { href: "/admin/lead-sources", label: "Lead sources", icon: Waypoints },
  { href: "/admin/pages", label: "Pages", icon: FileText },
  { href: "/admin/media", label: "Media", icon: Images },
  { href: "/admin/blogs", label: "Blogs", icon: Newspaper },
  { href: "/admin/seo", label: "SEO", icon: Search },
  { href: "/admin/forms", label: "Forms", icon: FormInput },
  { href: "/admin/google-reviews", label: "Google reviews", icon: Star },
  { href: "/admin/header-footer", label: "Header & footer", icon: PanelTop },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

const rowClass = "flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[15px] transition";

export function Sidebar({ email, newLeads }: { email: string; newLeads: number }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <aside className="z-40 bg-[#1c1c1c] text-white max-lg:sticky max-lg:top-0 lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 lg:flex-col">
      <div className="flex h-16 shrink-0 items-center gap-3 px-5">
        <span className="rounded-md bg-white px-1.5 py-1">
          <Image src="/images/logo.png" alt="" width={43} height={30} loading="eager" />
        </span>
        <span className="font-heading text-[15px] font-semibold">Website admin</span>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="admin-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          className="ml-auto flex size-10 items-center justify-center lg:hidden"
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      <nav
        id="admin-menu"
        aria-label="Admin"
        className={cn(
          "flex-col gap-0.5 overflow-y-auto px-3 pb-5 max-lg:absolute max-lg:inset-x-0 max-lg:max-h-[calc(100dvh-64px)] max-lg:bg-[#1c1c1c] lg:flex lg:grow",
          open ? "flex" : "hidden",
        )}
      >
        {items.map(({ href, label, icon: Icon }) => {
          const current = href === "/admin" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              aria-current={current ? "page" : undefined}
              className={cn(rowClass, current ? "bg-brand font-semibold text-black" : "text-white/80 hover:bg-white/10")}
            >
              <Icon aria-hidden className="size-[18px]" />
              {label}
              {href === "/admin/leads" && newLeads > 0 && (
                <span className={cn("ml-auto rounded-full px-2 text-[13px] leading-6 font-semibold", current ? "bg-black text-white" : "bg-brand text-black")}>
                  {newLeads}
                  <span className="sr-only"> new</span>
                </span>
              )}
            </Link>
          );
        })}
        <div className="mt-4 border-t border-white/10 pt-4 lg:mt-auto">
          <p className="truncate px-3 pb-1 text-[13px] text-white/60">{email}</p>
          <a href="/" target="_blank" className={cn(rowClass, "text-white/80 hover:bg-white/10")}>
            <ExternalLink aria-hidden className="size-[18px]" />
            View website
          </a>
          <form action={logout}>
            <button className={cn(rowClass, "text-white/80 hover:bg-white/10")}>
              <LogOut aria-hidden className="size-[18px]" />
              Sign out
            </button>
          </form>
        </div>
      </nav>
    </aside>
  );
}
