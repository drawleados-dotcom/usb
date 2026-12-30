"use client";

import { ImageUp, Star } from "lucide-react";
import Image from "next/image";
import { Fragment, useState } from "react";
import type { Field, FieldErrors, Item } from "@/lib/content/schema";
import { cn } from "@/lib/utils";
import { inputClass, secondaryButton } from "./form";
import { MediaPicker } from "./media-picker";

type ControlProps = {
  id: string;
  field: Field;
  value: string | number;
  describedBy?: string;
  invalid: boolean;
  onChange: (value: string | number) => void;
};

function ImageControl({ id, field, value, describedBy, invalid, onChange }: ControlProps) {
  const [picking, setPicking] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-4">
      <div className={cn("relative h-24 w-32 overflow-hidden rounded-lg border bg-black/5", invalid ? "border-play" : "border-black/10")}>
        {value && <Image src={String(value)} alt="" fill sizes="128px" className="object-contain" />}
      </div>
      <button id={id} type="button" aria-describedby={describedBy} onClick={() => setPicking(true)} className={secondaryButton}>
        <ImageUp className="size-4" />
        {value ? "Replace" : "Choose photo"}
      </button>
      {field.optional && value && (
        <button type="button" onClick={() => onChange("")} className="h-11 px-2 text-[15px] text-slate hover:underline">
          Remove
        </button>
      )}
      <MediaPicker open={picking} onClose={() => setPicking(false)} onPick={onChange} />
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

type FieldGridProps = {
  idPrefix: string;
  fields: Field[];
  data: Item;
  errors: FieldErrors;
  onChange: (name: string, value: string | number) => void;
};

/** Fields in two columns, with a title wherever a new block starts. */
export function FieldGrid({ idPrefix, fields, data, errors, onChange }: FieldGridProps) {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      {fields.map((field) => (
        <Fragment key={field.name}>
          {field.heading && (
            <h3 className="border-t border-black/10 pt-6 font-heading text-[17px] font-semibold text-navy first:border-0 first:pt-0 md:col-span-2">
              {field.heading}
            </h3>
          )}
          <FieldRow
            id={`${idPrefix}-${field.name}`}
            field={field}
            value={data[field.name] ?? ""}
            error={errors[field.name]}
            onChange={(value) => onChange(field.name, value)}
          />
        </Fragment>
      ))}
    </div>
  );
}
