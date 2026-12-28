"use client";

import { ChevronRight } from "lucide-react";
import { Accordion as AccordionPrimitive } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const Accordion = AccordionPrimitive.Root;

export function AccordionItem({ className, ...props }: ComponentProps<typeof AccordionPrimitive.Item>) {
  return (
    <AccordionPrimitive.Item
      className={cn(
        "rounded-[18px] border border-faq-border bg-white shadow-[0_2px_6px_rgba(19,18,66,0.05)] transition-shadow",
        "data-[state=open]:border-[#fdf4db] data-[state=open]:shadow-[0_6px_16px_rgba(0,0,0,0.07)]",
        className,
      )}
      {...props}
    />
  );
}

export function AccordionTrigger({ className, children, ...props }: ComponentProps<typeof AccordionPrimitive.Trigger>) {
  return (
    <AccordionPrimitive.Header>
      <AccordionPrimitive.Trigger
        className={cn(
          "group flex min-h-[86px] w-full items-center justify-between gap-4 px-5 py-6 text-left text-[17px] leading-6 font-medium text-faq-title md:px-8 md:text-[20px]",
          className,
        )}
        {...props}
      >
        {children}
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white shadow-[0_3px_8px_rgba(8,15,52,0.08)]">
          <ChevronRight
            aria-hidden
            className="size-5 text-faq-text transition-transform duration-200 group-data-[state=open]:rotate-90"
          />
        </span>
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

export function AccordionContent({ className, children, ...props }: ComponentProps<typeof AccordionPrimitive.Content>) {
  return (
    <AccordionPrimitive.Content
      className="-mt-4 overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down"
      {...props}
    >
      <div className={cn("px-5 pb-8 text-[15px] leading-[27px] text-faq-text md:pr-20 md:pl-8 md:text-[16px]", className)}>
        {children}
      </div>
    </AccordionPrimitive.Content>
  );
}
