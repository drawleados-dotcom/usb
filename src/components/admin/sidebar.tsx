"use client";

import { ExternalLink, KeyRound, LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { logout } from "@/lib/auth/actions";
import { sections } from "@/lib/content/schema";
import { cn } from "@/lib/utils";

const groups = [...new Set(sections.map((section) => section.group))];
const rowClass = "flex min-h-10 w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[14px] transition";

export function Sidebar({ email }: { email: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const item = (href: string, label: string, icon?: React.ReactNode) => (
    <Link
      key={href}
      href={href}
      onClick={() => setOpen(false)}
      aria-current={pathname === href ? "page" : undefined}
      className={cn(rowClass, pathname === href ? "bg-brand font-semibold text-black" : "text-white/80 hover:bg-white/10")}
    >
      {icon}
      {label}
    </Link>
  );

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
        {item("/admin", "Overview", <LayoutDashboard className="size-4" />)}
        {groups.map((group) => (
          <div key={group} className="mt-4">
            <p className="px-3 pb-1 text-[12px] font-medium text-white/50">{group}</p>
            {sections.filter((s) => s.group === group).map((s) => item(`/admin/${s.key}`, s.title))}
          </div>
        ))}
        <div className="mt-4 border-t border-white/10 pt-4">
          <p className="truncate px-3 pb-1 text-[12px] text-white/50">{email}</p>
          {item("/admin/account", "Change password", <KeyRound className="size-4" />)}
          <a href="/" target="_blank" className={cn(rowClass, "text-white/80 hover:bg-white/10")}>
            <ExternalLink className="size-4" />
            View website
          </a>
          <form action={logout}>
            <button className={cn(rowClass, "text-white/80 hover:bg-white/10")}>
              <LogOut className="size-4" />
              Sign out
            </button>
          </form>
        </div>
      </nav>
    </aside>
  );
}
