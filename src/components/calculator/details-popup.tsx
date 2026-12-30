"use client";

import { X } from "lucide-react";
import { Dialog } from "radix-ui";
import { LeadForm } from "@/components/site/lead-form";
import type { Content } from "@/lib/content/defaults";

type DetailsPopupProps = {
  text: Content["calculatorForm"];
  fields: Content["calculatorFields"];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSent: () => void;
};

/** Asks who the estimate is for. The cost is shown once this is sent. */
export function DetailsPopup({ text, fields, open, onOpenChange, onSent }: DetailsPopupProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-black/60" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-[60] max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] max-w-[500px] -translate-1/2 overflow-y-auto rounded-[24px] bg-white p-6 shadow-2xl outline-none md:p-9">
          <Dialog.Title className="pr-10 font-heading text-[26px] leading-tight font-semibold text-navy md:text-[30px]">{text.title}</Dialog.Title>
          <Dialog.Description className="mt-2 mb-6 text-[16px] leading-6 text-slate">{text.text}</Dialog.Description>
          <LeadForm form="calculator" fields={fields} button={text.button} note={text.note} onSent={onSent} />
          <Dialog.Close
            aria-label="Close"
            className="absolute top-4 right-4 flex size-11 items-center justify-center rounded-full bg-white text-ink transition hover:bg-black/5"
          >
            <X className="size-5" />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
