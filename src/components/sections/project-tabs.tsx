"use client";

import { useEffect, useRef, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type Tab = { value: string; label: string; count: number; cards: React.ReactNode };

/**
 * Holds the tabs and cards in place while scrolling down moves the cards sideways.
 * CSS (`project-runway` in globals.css) sets how long they stay; this keeps the cards in step with the page.
 */
export function ProjectTabs({ tabs }: { tabs: Tab[] }) {
  const [active, setActive] = useState(tabs[0]?.value);
  const runway = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const count = tabs.find((tab) => tab.value === active)?.count ?? 0;

  useEffect(() => {
    const track = stage.current?.querySelector<HTMLElement>("[data-track]");
    if (!track) return;
    let written = track.scrollLeft;

    function measure() {
      const style = getComputedStyle(stage.current!);
      if (style.position !== "sticky") return null;
      const box = runway.current!.getBoundingClientRect();
      const length = box.height - stage.current!.offsetHeight;
      const passed = parseFloat(style.top) - box.top;
      return { length, passed, progress: length > 0 ? Math.min(Math.max(passed / length, 0), 1) : 0 };
    }

    // Page scrolled: move the cards.
    function onPageScroll() {
      const now = measure();
      if (!now) {
        track!.style.overflowX = "";
        return;
      }
      // Swiping sideways only makes sense while the cards are held in place.
      const held = now.passed >= -1 && now.passed <= now.length + 1;
      track!.style.overflowX = now.length <= 0 || held ? "" : "hidden";
      const left = now.progress * (track!.scrollWidth - track!.clientWidth);
      if (Math.abs(track!.scrollLeft - left) > 1) track!.scrollLeft = left;
      written = track!.scrollLeft;
    }

    // Cards moved by a swipe, trackpad or keyboard focus: move the page to match.
    function onTrackScroll() {
      if (Math.abs(track!.scrollLeft - written) <= 1) return;
      written = track!.scrollLeft;
      const now = measure();
      const max = track!.scrollWidth - track!.clientWidth;
      if (!now || now.length <= 0 || max <= 0) return;
      window.scrollTo({ top: window.scrollY - now.passed + (written / max) * now.length, behavior: "instant" });
    }

    onPageScroll();
    window.addEventListener("scroll", onPageScroll, { passive: true });
    window.addEventListener("resize", onPageScroll);
    track.addEventListener("scroll", onTrackScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onPageScroll);
      window.removeEventListener("resize", onPageScroll);
      track.removeEventListener("scroll", onTrackScroll);
    };
  }, [active]);

  /** Shows the new tab from its first card, even when the last one was part-way through. */
  function change(value: string) {
    const style = getComputedStyle(stage.current!);
    const passed = parseFloat(style.top) - runway.current!.getBoundingClientRect().top;
    if (style.position === "sticky" && passed > 0) window.scrollTo({ top: window.scrollY - passed, behavior: "instant" });
    setActive(value);
  }

  return (
    <Tabs value={active} onValueChange={change} className="mt-7">
      <div ref={runway} className="project-runway" style={{ "--count": count } as React.CSSProperties}>
        <div ref={stage} className="flex flex-col items-center pin:sticky pin:top-(--stage-top) pin:h-(--stage)">
          <TabsList aria-label="Project status" className="shrink-0">
            {tabs.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value}>
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
          {tabs.map((tab) => (
            <TabsContent
              key={tab.value}
              value={tab.value}
              className="mt-4 min-h-0 w-full text-left data-[state=active]:flex-1 md:mt-[clamp(12px,calc(100svh-845px),55px)]"
            >
              <div
                data-track
                className="no-scrollbar flex h-full gap-(--gap) overflow-x-auto px-(--gutter) py-1 not-pin:snap-x not-pin:snap-proximity not-pin:scroll-pl-(--gutter)"
              >
                {tab.cards}
              </div>
            </TabsContent>
          ))}
        </div>
      </div>
    </Tabs>
  );
}
