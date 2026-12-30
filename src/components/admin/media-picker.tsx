"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { loadMedia } from "@/lib/media/actions";
import type { MediaItem } from "@/lib/media/store";
import { Modal } from "./modal";
import { UploadButton } from "./upload-button";

type MediaPickerProps = { open: boolean; onClose: () => void; onPick: (src: string) => void };

function Library({ onPick }: { onPick: (src: string) => void }) {
  const [items, setItems] = useState<MediaItem[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    loadMedia().then((media) => (media ? setItems(media) : setFailed(true)), () => setFailed(true));
  }, []);

  return (
    <>
      <UploadButton onUploaded={onPick} />
      <h3 className="mt-6 mb-3 text-[14px] font-medium text-ink">Or choose from your media</h3>
      {failed && <p className="text-[14px] text-red-700">Your media couldn’t be loaded. Reload the page and try again.</p>}
      {!items && !failed && <p className="text-[14px] text-slate">Loading…</p>}
      {items && (
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5">
          {items.map((item) => (
            <li key={item.src}>
              <button
                type="button"
                title={item.label}
                aria-label={item.label}
                onClick={() => onPick(item.src)}
                className="relative block aspect-square w-full overflow-hidden rounded-lg border border-black/10 bg-black/5 transition hover:border-amber-dot"
              >
                <Image src={item.src} alt="" fill sizes="160px" className="object-contain" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export function MediaPicker({ open, onClose, onPick }: MediaPickerProps) {
  return (
    <Modal open={open} onClose={onClose} title="Choose a photo" wide>
      <Library
        onPick={(src) => {
          onPick(src);
          onClose();
        }}
      />
    </Modal>
  );
}
