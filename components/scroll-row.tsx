"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

const FADE = "1.5rem";

/**
 * A row that scrolls sideways when its content doesn't fit. Edges that have
 * more content past them fade out, so it's clear there's more to scroll to,
 * and on mount the selected item ([aria-current="page"] or
 * [aria-pressed="true"]) is scrolled into view.
 */
export function ScrollRow({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [fade, setFade] = useState({ start: false, end: false });

  useEffect(() => {
    const row = ref.current;
    if (!row) return;

    // Center the selected item (scrollIntoView could also scroll the page).
    const selected = row.querySelector<HTMLElement>(
      '[aria-current="page"], [aria-pressed="true"]',
    );
    if (selected) {
      row.scrollLeft =
        selected.offsetLeft - (row.clientWidth - selected.offsetWidth) / 2;
    }

    const update = () =>
      setFade({
        start: row.scrollLeft > 1,
        end: row.scrollLeft + row.clientWidth < row.scrollWidth - 1,
      });
    update();
    row.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(row);
    return () => {
      row.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, []);

  const mask =
    fade.start || fade.end
      ? `linear-gradient(to right, ${fade.start ? "transparent" : "black"}, black ${FADE}, black calc(100% - ${FADE}), ${fade.end ? "transparent" : "black"})`
      : undefined;

  return (
    <div
      ref={ref}
      // relative: offsetLeft of the selected item is measured from here
      className={cn("relative overflow-x-auto", className)}
      style={{ maskImage: mask, WebkitMaskImage: mask }}
    >
      {children}
    </div>
  );
}
