import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { siteConfig } from "@/config/site";
import { ScrollRow } from "@/components/scroll-row";

/**
 * Second header row under the navbar (games years, pathways). Starts with the
 * section's name in its accent color, then quieter links than the navbar
 * (smaller, muted, thin bar) so it reads as a sub-level. The current item's
 * bar stays full width and shrinks away while another item is hovered.
 *
 * `end` fills the right side of the row (e.g. the games jam picker) and wraps
 * under the links on narrow screens. The row lines up with the navbar's left
 * edge; the links scroll sideways (with faded edges) when they don't fit.
 */
export function SubNav({
  section,
  items,
  current,
  end,
  className,
}: {
  /** href of the navbar section this row belongs to, e.g. "/games". */
  section: string;
  items: { href: string; label: string }[];
  /** href of the current item; none is marked when omitted. */
  current?: string;
  end?: ReactNode;
  className?: string;
}) {
  const nav = siteConfig.navItems.find((item) => item.href === section);

  return (
    <div className="shrink-0 border-y border-gray-100 bg-background/70 backdrop-blur-lg">
      <div
        className={cn(
          "mx-auto flex flex-wrap items-center gap-x-8 px-6",
          className,
        )}
      >
        <nav
          aria-label={nav?.label}
          className="flex max-w-full min-w-0 items-center gap-5"
        >
          <span
            className={cn(
              "shrink-0 text-xs font-semibold tracking-widest uppercase",
              nav?.text,
            )}
          >
            {nav?.label}
          </span>
          {/* py leaves room for the bar, which overflow-x would otherwise clip */}
          <ScrollRow className="min-w-0">
            <ul className="group/sub flex w-max items-center gap-4 py-2.5 text-sm sm:text-base">
              {items.map((item) => {
                const active = item.href === current;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group relative text-nowrap transition-colors",
                        active
                          ? "text-foreground"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {item.label}
                      <span
                        className={cn(
                          "absolute -bottom-1 left-0 h-0.5 transition-all duration-300 ease-in-out group-hover:w-full",
                          nav?.bg,
                          active
                            ? "w-full group-has-[a:not([aria-current]):hover]/sub:w-0"
                            : "w-0",
                        )}
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </ScrollRow>
        </nav>

        {end && <div className="max-w-full min-w-0 sm:ml-auto">{end}</div>}
      </div>
    </div>
  );
}
