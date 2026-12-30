"use client";

import { X } from "lucide-react";
import Image from "next/image";
import { Dialog } from "radix-ui";
import { useEffect, useState } from "react";
import type { Content } from "@/lib/content/defaults";
import { ENQUIRY } from "@/lib/content/page-href";
import { cn } from "@/lib/utils";
import { LeadForm } from "./lead-form";

const SEEN = "usb_popup_seen";
const DAY = 24 * 60 * 60 * 1000;
const waits: Record<string, number> = { day: DAY, week: 7 * DAY, month: 30 * DAY };

/** Remembers when the popup was last seen, so it doesn't keep opening by itself. */
export function markSeen() {
  try {
    sessionStorage.setItem(SEEN, "1");
    localStorage.setItem(SEEN, String(Date.now()));
  } catch {
    // Storage is turned off.
  }
}

function seenRecently(repeat: string) {
  try {
    if (sessionStorage.getItem(SEEN)) return true;
    return repeat !== "visit" && Date.now() - Number(localStorage.getItem(SEEN)) < waits[repeat];
  } catch {
    return true;
  }
}

export function EnquiryPopup({ popup, fields }: { popup: Content["popup"]; fields: Content["popupFields"] }) {
  const [open, setOpen] = useState(false);
  const { auto, delay, repeat } = popup;

  function change(next: boolean) {
    setOpen(next);
    if (next) markSeen();
  }

  useEffect(() => {
    const show = () => {
      setOpen(true);
      markSeen();
    };
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest?.("a[href]");
      if (link?.getAttribute("href") !== ENQUIRY || event.metaKey || event.ctrlKey) return;
      event.preventDefault();
      show();
    };
    const onHash = () => location.hash === ENQUIRY && show();
    onHash();
    document.addEventListener("click", onClick);
    window.addEventListener("hashchange", onHash);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("hashchange", onHash);
    };
  }, []);

  useEffect(() => {
    if (auto !== "on" || seenRecently(repeat)) return;
    const timer = setTimeout(() => {
      // Someone already typing in a form shouldn't be interrupted.
      if (seenRecently(repeat) || document.activeElement?.closest("form")) return;
      setOpen(true);
      markSeen();
    }, delay * 1000);
    return () => clearTimeout(timer);
  }, [auto, delay, repeat]);

  return (
    <Dialog.Root open={open} onOpenChange={change}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-black/60" />
        <Dialog.Content
          className={cn(
            "fixed top-1/2 left-1/2 z-[60] grid max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] -translate-1/2 overflow-y-auto rounded-[24px] bg-white shadow-2xl outline-none",
            popup.image ? "max-w-[860px] md:grid-cols-[2fr_3fr]" : "max-w-[500px]",
          )}
        >
          {popup.image && (
            <div className="relative hidden md:block">
              <Image src={popup.image} alt={popup.imageAlt} fill sizes="344px" className="object-cover" />
            </div>
          )}
          <div className="p-6 md:p-9">
            <Dialog.Title className="pr-10 font-heading text-[26px] leading-tight font-semibold text-navy md:text-[30px]">{popup.title}</Dialog.Title>
            <Dialog.Description className="mt-2 mb-6 text-[16px] leading-6 text-slate">{popup.text}</Dialog.Description>
            <LeadForm form="popup" fields={fields} button={popup.button} note={popup.note} />
          </div>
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
