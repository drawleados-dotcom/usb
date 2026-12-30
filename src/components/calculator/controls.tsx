import { cn } from "@/lib/utils";

const focusRing = "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-navy";

type ChoiceProps = {
  name: string;
  checked: boolean;
  onSelect: () => void;
  children: React.ReactNode;
  className?: string;
};

/** A radio button drawn as a card or pill. */
export function Choice({ name, checked, onSelect, children, className }: ChoiceProps) {
  return (
    <label
      className={cn(
        "relative cursor-pointer border text-center transition",
        focusRing,
        checked ? "border-amber-dot bg-cream shadow-[inset_0_0_0_1px_var(--color-amber-dot)]" : "border-black/15 bg-white hover:border-amber-dot",
        className,
      )}
    >
      <input type="radio" name={name} checked={checked} onChange={onSelect} className="sr-only" />
      {children}
    </label>
  );
}

export function Switch({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className={cn("relative ml-auto flex shrink-0 cursor-pointer rounded-full p-2", focusRing)}>
      <input
        type="checkbox"
        role="switch"
        aria-label={label}
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className="h-7 w-12 rounded-full bg-black/20 p-1 transition peer-checked:bg-amber-dot after:block after:size-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5"
      />
    </label>
  );
}

export const numberInput =
  "h-11 rounded-lg border border-black/20 bg-white px-3 text-right text-[16px] font-semibold text-ink tabular-nums aria-invalid:border-play disabled:bg-black/5 disabled:text-slate-light";

type SliderProps = Omit<React.ComponentProps<"input">, "onChange" | "value"> & {
  min: number;
  max: number;
  value: number;
  onChange: (value: string) => void;
};

export function Slider({ min, max, value, onChange, className, ...props }: SliderProps) {
  const fill = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
  return (
    <input
      type="range"
      min={min}
      max={max}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className={cn("slider block", className)}
      style={{ "--fill": `${fill}%` } as React.CSSProperties}
      {...props}
    />
  );
}

type AreaFieldProps = {
  id: string;
  label: string;
  value: string;
  min: number;
  max: number;
  error?: string;
  onChange: (value: string) => void;
};

/** A slider for quick changes, with a box for exact numbers. */
export function AreaField({ id, label, value, min, max, error, onChange }: AreaFieldProps) {
  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <label htmlFor={id} className="text-[16px] font-semibold text-navy">
          {label}
        </label>
        <span className="flex items-center gap-2 text-[14px] text-slate">
          <input
            id={id}
            type="number"
            inputMode="numeric"
            min={min}
            max={max}
            value={value}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            onChange={(event) => onChange(event.target.value)}
            className={cn(numberInput, "w-28")}
          />
          sq.ft
        </span>
      </div>
      <Slider
        aria-label={`${label} slider`}
        min={min}
        max={max}
        step={50}
        value={Number(value) || min}
        onChange={onChange}
        className="mt-3"
      />
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1 text-[14px] text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
