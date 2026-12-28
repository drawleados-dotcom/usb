import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center rounded-full text-center text-[18px] whitespace-nowrap tracking-[-0.03em] transition hover:brightness-95 active:scale-[0.98] md:text-[20px]",
  {
    variants: {
      variant: {
        brand: "bg-brand text-black",
        hero: "bg-brand-hero text-black",
        light: "bg-white/90 text-black",
        muted: "bg-[#d3d3d3] text-[#393939]",
        dark: "bg-[#1c1c1c] text-white hover:brightness-125",
      },
      size: {
        sm: "h-[42px] px-5",
        md: "h-[46px] px-4",
        lg: "h-12 px-[26px]",
      },
    },
    defaultVariants: { variant: "brand", size: "sm" },
  },
);

type ButtonProps = ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean };

export function Button({ className, variant, size, asChild, ...props }: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button";
  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
