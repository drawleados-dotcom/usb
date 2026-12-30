"use client";

import { ExternalLink, Trash2 } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { deleteMedia } from "@/lib/media/actions";
import type { MediaItem } from "@/lib/media/store";
import { cn } from "@/lib/utils";
import { ConfirmButton } from "./confirm-button";
import { UploadButton } from "./upload-button";

const filters = [
  { value: "all", label: "All" },
  { value: "uploaded", label: "Uploaded" },
  { value: "unused", label: "Not used" },
];
const iconButton = "flex size-10 items-center justify-center rounded-lg text-slate transition hover:bg-black/5";

const formatSize = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);

export function MediaLibrary({ items, usage }: { items: MediaItem[]; usage: Record<string, string[]> }) {
  const router = useRouter();
  const [filter, setFilter] = useState("all");
  const shown = items.filter((item) => (filter === "uploaded" ? !item.original : filter === "unused" ? !usage[item.src] : true));

  return (
    <>
      <UploadButton multiple onUploaded={() => router.refresh()} />
      <div className="mt-7 mb-4 flex flex-wrap items-center gap-2">
        {filters.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
            className={cn("h-10 rounded-full border px-4 text-[14px]", filter === value ? "border-amber-dot bg-cream font-medium" : "border-black/15 bg-white")}
          >
            {label}
          </button>
        ))}
        <p className="ml-auto text-[14px] text-slate">{shown.length === 1 ? "1 photo" : `${shown.length} photos`}</p>
      </div>
      {shown.length === 0 && <p className="rounded-xl border border-black/10 bg-white p-6 text-[15px] text-slate">No photos here yet.</p>}
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
        {shown.map((item) => {
          const places = usage[item.src];
          return (
            <li key={item.src} className="flex flex-col overflow-hidden rounded-xl border border-black/10 bg-white">
              <div className="relative aspect-[4/3] bg-black/5">
                <Image src={item.src} alt="" fill sizes="260px" className="object-contain" />
              </div>
              <div className="flex grow items-start gap-1 p-3 pr-1.5">
                <div className="min-w-0 grow">
                  <p title={item.label} className="truncate text-[14px] font-medium text-ink">{item.label}</p>
                  <p className="mt-0.5 text-[13px] leading-5 text-slate-light">
                    {formatSize(item.size)}
                    <br />
                    {places ? `Used in ${places[0]}${places.length > 1 ? ` and ${places.length - 1} more` : ""}` : "Not used"}
                  </p>
                </div>
                <a href={item.src} target="_blank" aria-label={`Open ${item.label}`} className={iconButton}>
                  <ExternalLink className="size-4" />
                </a>
                {!item.original && (
                  <ConfirmButton
                    title="Delete this photo?"
                    text="It will be removed from your media for good."
                    label="Delete photo"
                    ariaLabel={`Delete ${item.label}`}
                    action={() => deleteMedia(item.src)}
                    className={cn(iconButton, "hover:bg-red-50 hover:text-red-700")}
                  >
                    <Trash2 className="size-4" />
                  </ConfirmButton>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
