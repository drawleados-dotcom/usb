"use client";

import { useActionState } from "react";
import { saveGoogle } from "@/lib/google-actions";
import { Input, Notice, inputClass, primaryButton } from "./form";

type GoogleFormProps = { live: boolean; placeId: string; dailyLimit: number; /** The end of the saved key. */ keyEnd: string };

export function GoogleForm({ live, placeId, dailyLimit, keyEnd }: GoogleFormProps) {
  const [state, action, pending] = useActionState(saveGoogle, {});
  return (
    <form action={action} className="grid gap-5 md:grid-cols-2">
      <div>
        <label htmlFor="live" className="mb-1.5 block text-[14px] font-medium text-ink">Show on the website</label>
        <select id="live" name="live" defaultValue={live ? "yes" : "no"} key={String(live)} className={inputClass}>
          <option value="yes">Live reviews from Google</option>
          <option value="no">Reviews typed below</option>
        </select>
      </div>
      <Input id="dailyLimit" name="dailyLimit" type="number" min={1} max={10000} label="Most lookups a day (30 stays free)" key={`limit-${dailyLimit}`} defaultValue={dailyLimit} required />
      <Input id="placeId" name="placeId" label="Google place ID" key={placeId} defaultValue={placeId} required />
      <div>
        <Input
          id="apiKey"
          name="apiKey"
          type="password"
          autoComplete="off"
          label="Google Places API key"
          placeholder={keyEnd ? `Saved, ends in ${keyEnd}` : "Not set"}
        />
        {keyEnd && (
          <label className="mt-2 flex items-center gap-2 text-[14px] text-slate">
            <input type="checkbox" name="removeKey" value="yes" className="size-4 accent-amber-dot" />
            Remove the saved key
          </label>
        )}
      </div>
      <div className="grid gap-4 md:col-span-2">
        {state.error && <Notice tone="error">{state.error}</Notice>}
        {state.success && <Notice tone="success">{state.success}</Notice>}
        <button disabled={pending} className={`${primaryButton} justify-self-start`}>
          {pending ? "Checking…" : "Save and test"}
        </button>
      </div>
    </form>
  );
}
