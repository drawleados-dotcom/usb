"use client";

import { Tabs as TabsPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const Tabs = TabsPrimitive.Root;
export const TabsContent = TabsPrimitive.Content;

export function TabsList({ className, ...props }: ComponentProps<typeof TabsPrimitive.List>) {
  return (
    <TabsPrimitive.List
      className={cn("inline-flex h-[53px] items-center rounded-full bg-[#f5f5f7] px-[7px] md:px-[14px]", className)}
      {...props}
    />
  );
}

export function TabsTrigger({ className, ...props }: ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      className={cn(
        "h-[39px] rounded-full px-2.5 text-[13px] tracking-[-0.047em] whitespace-nowrap text-black/50 transition-colors hover:text-ink sm:px-[17px] md:first:mr-[15px] sm:text-[17px] md:text-[20px]",
        "data-[state=active]:bg-white data-[state=active]:text-ink data-[state=active]:shadow-[0_2px_8px_rgba(0,0,0,0.12)]",
        className,
      )}
      {...props}
    />
  );
}
