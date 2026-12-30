"use client";

import { useEffect } from "react";
import type { Visit } from "@/lib/leads/sources";

const KEY = "usb_visit";
const CLICK_IDS = ["gclid", "gbraid", "wbraid"];

/** Where this visitor came from. Kept in this browser tab, and sent only with an enquiry. */
export function readVisit(): Visit | null {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? "null");
  } catch {
    return null;
  }
}

export function VisitTracker() {
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const get = (name: string) => (params.get(name) ?? "").slice(0, 100);
    const click = CLICK_IDS.find((id) => params.has(id)) ?? "";
    // A new campaign link replaces the earlier visit. Ordinary pages don't.
    if (readVisit() && !click && !params.has("utm_source")) return;
    const referrer = document.referrer && URL.canParse(document.referrer) ? new URL(document.referrer).hostname : "";
    const visit: Visit = {
      source: get("utm_source"),
      medium: get("utm_medium"),
      campaign: get("utm_campaign"),
      click,
      referrer: referrer === location.hostname ? "" : referrer,
    };
    try {
      sessionStorage.setItem(KEY, JSON.stringify(visit));
    } catch {
      // Storage is turned off. The lead is saved without a source.
    }
  }, []);
  return null;
}
