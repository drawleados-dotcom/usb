"use client";

import { ImageUp } from "lucide-react";
import { useRef, useState } from "react";
import { uploadImage } from "@/lib/media/actions";
import { primaryButton } from "./form";

const MAX_UPLOAD = 8 * 1024 * 1024;

/** Uploads one photo at a time and reports each one. */
export function UploadButton({ multiple, onUploaded }: { multiple?: boolean; onUploaded: (src: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState("");
  const [errors, setErrors] = useState<string[]>([]);

  async function upload(files: File[]) {
    setErrors([]);
    for (const [i, file] of files.entries()) {
      setBusy(files.length > 1 ? `Uploading ${i + 1} of ${files.length}…` : "Uploading…");
      let error: string | undefined;
      if (file.size > MAX_UPLOAD) error = "Photos can be up to 8 MB.";
      else {
        const form = new FormData();
        form.set("file", file);
        try {
          const result = await uploadImage(form);
          error = result.error;
          if (result.src) onUploaded(result.src);
        } catch {
          error = "The upload didn't finish. Check your connection and try again.";
        }
      }
      if (error) setErrors((all) => [...all, files.length > 1 ? `${file.name}: ${error}` : error]);
    }
    setBusy("");
  }

  return (
    <div>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple={multiple}
        className="hidden"
        onChange={(event) => {
          const files = [...(event.target.files ?? [])];
          event.target.value = "";
          if (files.length) upload(files);
        }}
      />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <button type="button" disabled={Boolean(busy)} onClick={() => input.current?.click()} className={primaryButton}>
          <ImageUp className="size-4" />
          {busy || (multiple ? "Upload photos" : "Upload a photo")}
        </button>
        <p className="text-[13px] text-slate-light">JPG, PNG or WebP, up to 8 MB</p>
      </div>
      {errors.length > 0 && (
        <ul role="alert" className="mt-2 text-[14px] text-red-700">
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
