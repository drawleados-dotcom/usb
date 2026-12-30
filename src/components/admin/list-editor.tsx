import { ArrowDown, ArrowUp, ChevronDown, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import type { Field, FieldErrors, Item, Section } from "@/lib/content/schema";
import { cn } from "@/lib/utils";
import { FieldGrid } from "./fields";
import { secondaryButton } from "./form";

export type Row = { id: number; data: Item };

type ListEditorProps = {
  section: Section;
  list: NonNullable<Section["list"]>;
  rows: Row[];
  /** Keys are "position.field". */
  errors: FieldErrors;
  openId: number | null;
  idPrefix: string;
  newId: () => number;
  onOpen: (id: number | null) => void;
  onChange: (rows: Row[], errors: FieldErrors) => void;
};

export const withoutError = (errors: FieldErrors, key: string): FieldErrors =>
  Object.fromEntries(Object.entries(errors).filter(([other]) => other !== key));

const blank = (fields: Field[]): Item =>
  Object.fromEntries(fields.map((field) => [field.name, field.type === "rating" ? 5 : (field.options?.[0].value ?? "")]));

const iconButton = "flex size-10 shrink-0 items-center justify-center rounded-lg text-slate transition hover:bg-black/5 disabled:opacity-25";

export function ListEditor({ section, list, rows, errors, openId, idPrefix, newId, onOpen, onChange }: ListEditorProps) {
  const { fields } = section;
  const flexible = list.min !== list.max;
  const select = fields.find((field) => field.type === "select");

  /** Error keys use positions, so clear them when positions change. */
  const rearrange = (next: Row[]) => onChange(next, {});

  function move(index: number, by: number) {
    const next = [...rows];
    [next[index], next[index + by]] = [next[index + by], next[index]];
    rearrange(next);
  }

  function add() {
    const id = newId();
    rearrange([...rows, { id, data: blank(fields) }]);
    onOpen(id);
  }

  function edit(index: number, name: string, value: string | number) {
    onChange(
      rows.map((row, i) => (i === index ? { ...row, data: { ...row.data, [name]: value } } : row)),
      withoutError(errors, `${index}.${name}`),
    );
  }

  return (
    <>
      <ul className="grid grid-cols-1 gap-3">
        {rows.map((row, index) => {
          const name = String(row.data[list.titleField] || `New ${list.item}`);
          const expanded = openId === row.id;
          const rowErrors = Object.fromEntries(
            Object.entries(errors).flatMap(([key, text]) => (key.startsWith(`${index}.`) ? [[key.slice(`${index}.`.length), text]] : [])),
          );
          const detail = select?.options?.find((option) => option.value === row.data[select.name])?.label;
          return (
            <li key={row.id} className={cn("rounded-xl border bg-white", Object.keys(rowErrors).length ? "border-play" : "border-black/10")}>
              <div className="flex items-center gap-1 p-2">
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => onOpen(expanded ? null : row.id)}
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
                    {detail && <span className="block text-[13px] text-slate-light">{detail}</span>}
                  </span>
                </button>
                <button type="button" className={iconButton} disabled={index === 0} onClick={() => move(index, -1)} aria-label={`Move ${name} up`}>
                  <ArrowUp className="size-4" />
                </button>
                <button type="button" className={iconButton} disabled={index === rows.length - 1} onClick={() => move(index, 1)} aria-label={`Move ${name} down`}>
                  <ArrowDown className="size-4" />
                </button>
                {flexible && (
                  <button
                    type="button"
                    className={cn(iconButton, "hover:bg-red-50 hover:text-red-700")}
                    disabled={rows.length <= list.min}
                    onClick={() => rearrange(rows.filter((other) => other.id !== row.id))}
                    aria-label={`Delete ${name}`}
                  >
                    <Trash2 className="size-4" />
                  </button>
                )}
              </div>
              {expanded && (
                <div className="border-t border-black/10 p-5">
                  <FieldGrid idPrefix={`${idPrefix}-${row.id}`} fields={fields} data={row.data} errors={rowErrors} onChange={(field, value) => edit(index, field, value)} />
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {flexible && (
        <button type="button" onClick={add} disabled={rows.length >= list.max} className={cn(secondaryButton, rows.length > 0 && "mt-4")}>
          <Plus className="size-4" />
          Add {list.item}
        </button>
      )}
    </>
  );
}
