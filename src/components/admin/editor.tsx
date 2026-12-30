"use client";

import { useRef, useState, useTransition } from "react";
import { savePanel } from "@/lib/content/actions";
import type { Panel } from "@/lib/content/panels";
import type { FieldErrors, Item } from "@/lib/content/schema";
import { cn } from "@/lib/utils";
import { FieldGrid } from "./fields";
import { ListEditor, withoutError, type Row } from "./list-editor";
import { SaveBar } from "./save-bar";
import { useUnsavedWarning } from "./use-unsaved-warning";

export type EditorNotice = { tone: "error" | "success"; text: string } | null;

type EditorProps = { path: string; panel: Panel; initial: (Item | Item[])[] };

/** Edits every part of a section and saves them together. */
export function Editor({ path, panel, initial }: EditorProps) {
  const { parts } = panel;
  const [saved, setSaved] = useState<Row[][]>(() => initial.map((value) => [value].flat().map((data, id) => ({ id, data }))));
  const [values, setValues] = useState(saved);
  const [open, setOpen] = useState<string | null>(null);
  const [errors, setErrors] = useState<FieldErrors[]>([]);
  const [notice, setNotice] = useState<EditorNotice>(null);
  const [pending, startTransition] = useTransition();
  const nextId = useRef(1000);
  const dirty = values !== saved;
  useUnsavedWarning(dirty);

  function change(index: number, rows: Row[], partErrors: FieldErrors) {
    setValues(values.map((value, i) => (i === index ? rows : value)));
    setErrors(parts.map((_, i) => (i === index ? partErrors : (errors[i] ?? {}))));
    setNotice(null);
  }

  function save() {
    startTransition(async () => {
      try {
        const result = await savePanel(path, values.map((rows, i) => (parts[i].list ? rows.map((row) => row.data) : rows[0].data)));
        setErrors(result.errors ?? []);
        if (result.error) {
          setNotice({ tone: "error", text: result.error });
          // Open the first list item with a problem.
          const part = result.errors?.findIndex((partErrors, i) => parts[i].list && Object.keys(partErrors).some((key) => key !== "_")) ?? -1;
          if (part >= 0) setOpen(`${part}-${values[part][parseInt(Object.keys(result.errors![part])[0])].id}`);
          return;
        }
        setSaved(values);
        setNotice({ tone: "success", text: "Saved. Your website is updated." });
      } catch {
        setNotice({ tone: "error", text: "Your changes weren't saved. Check your connection and try again." });
      }
    });
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
    >
      {parts.map((part, i) => {
        const rows = values[i];
        const partErrors = errors[i] ?? {};
        // The page title already names a screen with one part.
        const showTitle = parts.length > 1 && part.title;
        return (
          <section key={i} className={cn(i > 0 && "mt-9")}>
            {showTitle && (
              <div className="mb-4">
                <h2 className="font-heading text-[18px] font-semibold text-navy">{part.title}</h2>
                {part.description && <p className="mt-1 max-w-[70ch] text-[14px] text-slate">{part.description}</p>}
              </div>
            )}
            {part.list ? (
              <ListEditor
                section={part}
                list={part.list}
                rows={rows}
                errors={partErrors}
                openId={open?.startsWith(`${i}-`) ? Number(open.slice(`${i}-`.length)) : null}
                idPrefix={`part-${i}`}
                newId={() => nextId.current++}
                onOpen={(id) => setOpen(id === null ? null : `${i}-${id}`)}
                onChange={(next, nextErrors) => change(i, next, nextErrors)}
              />
            ) : (
              <div className="rounded-xl border border-black/10 bg-white p-5 md:p-7">
                <FieldGrid
                  idPrefix={`part-${i}`}
                  fields={part.fields}
                  data={rows[0].data}
                  errors={partErrors}
                  onChange={(name, value) => {
                    change(i, [{ ...rows[0], data: { ...rows[0].data, [name]: value } }], withoutError(partErrors, name));
                  }}
                />
              </div>
            )}
          </section>
        );
      })}
      <SaveBar
        dirty={dirty}
        pending={pending}
        notice={notice}
        onDiscard={() => {
          setValues(saved);
          setErrors([]);
          setNotice(null);
        }}
      />
    </form>
  );
}
