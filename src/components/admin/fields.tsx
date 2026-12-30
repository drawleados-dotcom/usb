"use client";

import { ImageUp, Star } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { uploadImage } from "@/lib/content/actions";
import type { Field } from "@/lib/content/schema";
import { cn } from "@/lib/utils";
import { inputClass, secondaryButton } from "./form";

type ControlProps = {
  id: string;
  field: Field;
  value: string | number;
  describedBy?: string;
  invalid: boolean;
  onChange: (value: string | number) => void;
};

function ImageControl({ id, value, describedBy, invalid, onChange }: ControlProps) {
  const input = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<{ busy?: boolean; error?: string }>({});

  async function upload(file: File) {
    if (file.size > 8 * 1024 * 1024) return setStatus({ error: "Photos can be up to 8 MB." });
    setStatus({ busy: true });
    const form = new FormData();
    form.set("file", file);
    try {
      const result = await uploadImage(form);
      setStatus({ error: result.error });
      if (result.src) onChange(result.src);
    } catch {
      setStatus({ error: "The upload didn't finish. Check your connection and try again." });
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      <div className={cn("relative h-24 w-32 overflow-hidden rounded-lg border bg-black/5", invalid ? "border-play" : "border-black/10")}>
        {value && <Image src={String(value)} alt="" fill sizes="128px" className="object-contain" />}
      </div>
      <div>
        <input
          ref={input}
          id={id}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          tabIndex={-1}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) upload(file);
          }}
        />
        <button
          type="button"
          disabled={status.busy}
          aria-describedby={describedBy}
          onClick={() => input.current?.click()}
          className={secondaryButton}
        >
          <ImageUp className="size-4" />
          {status.busy ? "Uploading…" : value ? "Replace" : "Upload"}
        </button>
        <p className="mt-2 text-[13px] text-slate-light">JPG, PNG or WebP, up to 8 MB</p>
        {status.error && (
          <p role="alert" className="mt-1 text-[13px] text-red-700">
            {status.error}
          </p>
        )}
      </div>
    </div>
  );
}

function RatingControl({ id, value, onChange }: ControlProps) {
  return (
    <div role="radiogroup" aria-labelledby={`${id}-label`} className="flex">
      {[1, 2, 3, 4, 5].map((n) => (
        <label key={n} className="cursor-pointer rounded p-1 has-focus-visible:outline-2 has-focus-visible:outline-navy">
          <input type="radio" name={id} checked={value === n} onChange={() => onChange(n)} className="sr-only" />
          <span className="sr-only">{n} stars</span>
          <Star aria-hidden className={cn("size-7 text-star", n <= Number(value) && "fill-current")} strokeWidth={1.25} />
        </label>
      ))}
    </div>
  );
}

function Control(props: ControlProps) {
  const { id, field, value, describedBy, invalid, onChange } = props;
  if (field.type === "image") return <ImageControl {...props} />;
  if (field.type === "rating") return <RatingControl {...props} />;

  const shared = {
    id,
    value: String(value),
    "aria-invalid": invalid || undefined,
    "aria-describedby": describedBy,
    className: inputClass,
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      onChange(event.target.value),
  };
  if (field.type === "select")
    return (
      <select {...shared}>
        {field.options?.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    );
  if (field.type === "textarea")
    return <textarea {...shared} maxLength={field.max} rows={(field.max ?? 0) > 200 ? 4 : 2} className={cn(inputClass, "field-sizing-content")} />;
  if (field.type === "number")
    return <input {...shared} type="number" min={field.min} max={field.max} step={field.decimals ? "any" : 1} />;
  return <input {...shared} type="text" maxLength={field.max} />;
}

export function FieldRow({ error, ...props }: Omit<ControlProps, "describedBy" | "invalid"> & { error?: string }) {
  const { id, field } = props;
  const note = error ?? field.help;
  const wide = field.type === "textarea" || field.type === "image" || field.type === "link";
  const labelText = (
    <>
      {field.label}
      {field.optional && <span className="font-normal text-slate-light"> (optional)</span>}
    </>
  );
  return (
    <div className={wide ? "md:col-span-2" : undefined}>
      {field.type === "rating" ? (
        <p id={`${id}-label`} className="mb-1.5 text-[14px] font-medium text-ink">{labelText}</p>
      ) : (
        <label htmlFor={id} className="mb-1.5 block text-[14px] font-medium text-ink">{labelText}</label>
      )}
      <Control {...props} invalid={Boolean(error)} describedBy={note ? `${id}-note` : undefined} />
      {note && (
        <p id={`${id}-note`} className={cn("mt-1.5 text-[13px]", error ? "text-red-700" : "text-slate-light")}>
          {note}
        </p>
      )}
    </div>
  );
}
