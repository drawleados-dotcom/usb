"use client";

import { X } from "lucide-react";
import { Dialog } from "radix-ui";
import { cn } from "@/lib/utils";

type ModalProps = { open: boolean; onClose: () => void; title: string; wide?: boolean; children: React.ReactNode };

export function Modal({ open, onClose, title, wide, children }: ModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50" />
        <Dialog.Content
          aria-describedby={undefined}
          className={cn(
            "fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] -translate-1/2 flex-col rounded-2xl bg-white shadow-xl outline-none",
            wide ? "max-w-[860px]" : "max-w-[460px]",
          )}
        >
          <div className="flex items-center justify-between gap-4 border-b border-black/10 py-3 pr-3 pl-5">
            <Dialog.Title className="font-heading text-[18px] font-semibold text-navy">{title}</Dialog.Title>
            <Dialog.Close aria-label="Close" className="flex size-10 items-center justify-center rounded-lg text-slate hover:bg-black/5">
              <X className="size-5" />
            </Dialog.Close>
          </div>
          <div className="overflow-y-auto p-5">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
