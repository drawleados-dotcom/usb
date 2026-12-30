import { cn } from "@/lib/utils";
import { Notice, primaryButton, secondaryButton } from "./form";

type SaveBarProps = {
  dirty: boolean;
  pending: boolean;
  notice: { tone: "error" | "success"; text: string } | null;
  onDiscard: () => void;
  className?: string;
};

export function SaveBar({ dirty, pending, notice, onDiscard, className }: SaveBarProps) {
  return (
    <div className={cn("sticky bottom-0 z-10 mt-6 grid gap-3 border-t border-black/10 bg-[#f7f7f8] py-4", className)}>
      {notice && <Notice tone={notice.tone}>{notice.text}</Notice>}
      <div className="flex flex-wrap items-center gap-3">
        <button disabled={!dirty || pending} className={primaryButton}>
          {pending ? "Saving…" : "Save changes"}
        </button>
        <button type="button" disabled={!dirty || pending} className={secondaryButton} onClick={onDiscard}>
          Discard changes
        </button>
        {dirty && !pending && <p className="text-[14px] text-slate">You have unsaved changes.</p>}
      </div>
    </div>
  );
}
