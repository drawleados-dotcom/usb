"use client";

import { ArrowDown, ArrowUp, ChevronDown, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, useTransition } from "react";
import { saveSection } from "@/lib/content/actions";
import type { Field, FieldErrors, Item, Section } from "@/lib/content/schema";
import { cn } from "@/lib/utils";
import { FieldRow } from "./fields";
import { Notice, primaryButton, secondaryButton } from "./form";

type Row = { id: number; data: Item };

const blank = (fields: Field[]): Item =>
  Object.fromEntries(
    fields.map((field) => [field.name, field.type === "rating" ? 5 : (field.options?.[0].value ?? "")]),
  );

const toRows = (value: Item | Item[]): Row[] => [value].flat().map((data, id) => ({ id, data }));

/** Asks before leaving the page while there are unsaved edits. */
function useUnsavedWarning(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const onUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest?.("a[href]");
      if (!link || link.getAttribute("target") === "_blank") return;
      if (!window.confirm("Leave without saving your changes?")) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", onUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [dirty]);
}

export function Editor({ section, initial }: { section: Section; initial: Item | Item[] }) {
  const { list, fields } = section;
  const [saved, setSaved] = useState(() => toRows(initial));
  const [rows, setRows] = useState(saved);
  const [open, setOpen] = useState<number | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [notice, setNotice] = useState<{ tone: "error" | "success"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const nextId = useRef(rows.length);
  const dirty = rows !== saved;
  useUnsavedWarning(dirty);

  function change(next: Row[]) {
    setRows(next);
    setNotice(null);
  }

  function edit(index: number, name: string, value: string | number) {
    change(rows.map((row, i) => (i === index ? { ...row, data: { ...row.data, [name]: value } } : row)));
    const key = list ? `${index}.${name}` : name;
    if (errors[key]) setErrors(Object.fromEntries(Object.entries(errors).filter(([k]) => k !== key)));
  }

  /** Error keys use positions, so clear them when positions change. */
  function rearrange(next: Row[]) {
    change(next);
    setErrors({});
  }

  function move(index: number, by: number) {
    const next = [...rows];
    [next[index], next[index + by]] = [next[index + by], next[index]];
    rearrange(next);
  }

  function add() {
    const id = nextId.current++;
    rearrange([...rows, { id, data: blank(fields) }]);
    setOpen(id);
  }

  function save() {
    startTransition(async () => {
      try {
        const data = rows.map((row) => row.data);
        const result = await saveSection(section.key, list ? data : data[0]);
        setErrors(result.errors ?? {});
        if (result.error) {
          setNotice({ tone: "error", text: result.error });
          const first = Object.keys(result.errors ?? {})[0];
          if (list && first && first !== "_") setOpen(rows[parseInt(first)].id);
          return;
        }
        setSaved(rows);
        setNotice({ tone: "success", text: "Saved. Your website is updated." });
      } catch {
        setNotice({ tone: "error", text: "Your changes weren't saved. Check your connection and try again." });
      }
    });
  }

  const renderFields = (row: Row, index: number) => (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      {fields.map((field) => {
        const input = (
          <FieldRow
            key={field.name}
            id={`${section.key}-${row.id}-${field.name}`}
            field={field}
            value={row.data[field.name] ?? ""}
            error={errors[list ? `${index}.${field.name}` : field.name]}
            onChange={(value) => edit(index, field.name, value)}
          />
        );
        if (!field.heading) return input;
        return [
          <h2
            key={`${field.name}-heading`}
            className="border-t border-black/10 pt-6 font-heading text-[18px] font-semibold text-navy first:border-0 first:pt-0 md:col-span-2"
          >
            {field.heading}
          </h2>,
          input,
        ];
      })}
    </div>
  );

  const iconButton = "flex size-10 items-center justify-center rounded-lg text-slate transition hover:bg-black/5 disabled:opacity-25";

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
    >
      {list ? (
        <>
          <ul className="grid grid-cols-1 gap-3">
            {rows.map((row, index) => {
              const name = String(row.data[list.titleField] || `New ${list.item}`);
              const expanded = open === row.id;
              const invalid = Object.keys(errors).some((key) => key.startsWith(`${index}.`));
              const status = fields.find((f) => f.type === "select")?.options?.find((o) => o.value === row.data.status);
              return (
                <li key={row.id} className={cn("rounded-xl border bg-white", invalid ? "border-play" : "border-black/10")}>
                  <div className="flex items-center gap-1 p-2">
                    <button
                      type="button"
                      aria-expanded={expanded}
                      onClick={() => setOpen(expanded ? null : row.id)}
                      className="flex min-h-12 min-w-0 grow items-center gap-3 rounded-lg px-2 text-left"
                    >
                      <ChevronDown className={cn("size-4 shrink-0 text-slate transition-transform", !expanded && "-rotate-90")} />
                      {row.data.image && (
                        <span className="relative size-11 shrink-0 overflow-hidden rounded-md bg-black/5">
                          <Image src={String(row.data.image)} alt="" fill sizes="44px" className="object-cover" />
                        </span>
                      )}
                      <span className="min-w-0">
                        <span className="block truncate text-[15px] font-medium text-ink">{name}</span>
                        {status && <span className="block text-[13px] text-slate-light">{status.label}</span>}
                      </span>
                    </button>
                    <button type="button" className={iconButton} disabled={index === 0} onClick={() => move(index, -1)} aria-label={`Move ${name} up`}>
                      <ArrowUp className="size-4" />
                    </button>
                    <button type="button" className={iconButton} disabled={index === rows.length - 1} onClick={() => move(index, 1)} aria-label={`Move ${name} down`}>
                      <ArrowDown className="size-4" />
                    </button>
                    {list.min !== list.max && (
                      <button
                        type="button"
                        className={cn(iconButton, "hover:bg-red-50 hover:text-red-700")}
                        disabled={rows.length <= list.min}
                        onClick={() => rearrange(rows.filter((r) => r.id !== row.id))}
                        aria-label={`Delete ${name}`}
                      >
                        <Trash2 className="size-4" />
                      </button>
                    )}
                  </div>
                  {expanded && <div className="border-t border-black/10 p-5">{renderFields(row, index)}</div>}
                </li>
              );
            })}
          </ul>
          {list.min !== list.max && (
            <button type="button" onClick={add} disabled={rows.length >= list.max} className={cn(secondaryButton, "mt-4")}>
              <Plus className="size-4" />
              Add {list.item}
            </button>
          )}
        </>
      ) : (
        <div className="rounded-xl border border-black/10 bg-white p-5 md:p-7">{renderFields(rows[0], 0)}</div>
      )}

      <div className="sticky bottom-0 mt-6 grid gap-3 border-t border-black/10 bg-[#f7f7f8] py-4">
        {notice && <Notice tone={notice.tone}>{notice.text}</Notice>}
        <div className="flex flex-wrap items-center gap-3">
          <button disabled={!dirty || pending} className={primaryButton}>
            {pending ? "Saving…" : "Save changes"}
          </button>
          <button
            type="button"
            disabled={!dirty || pending}
            className={secondaryButton}
            onClick={() => {
              setRows(saved);
              setErrors({});
              setNotice(null);
            }}
          >
            Discard changes
          </button>
          {dirty && !pending && <p className="text-[14px] text-slate">You have unsaved changes.</p>}
        </div>
      </div>
    </form>
  );
}
