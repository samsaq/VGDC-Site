import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * A second header row under the navbar (games years, pathways): same look as
 * the navbar links, with the section's accent bar. The current item's bar
 * stays full width and shrinks away while another item is hovered. Scrolls
 * sideways when it doesn't fit, so it works at any width.
 *
 * `bar` is a full class name (e.g. "bg-success-alternative") so Tailwind can
 * see it.
 */
export function SubNav({
  label,
  items,
  current,
  bar,
  className,
}: {
  label: string;
  items: { href: string; label: string }[];
  /** href of the current item; none is marked when omitted. */
  current?: string;
  bar: string;
  className?: string;
}) {
  return (
    <nav
      aria-label={label}
      className={cn(
        "shrink-0 overflow-x-auto bg-background/70 px-6 backdrop-blur-lg",
        className,
      )}
    >
      {/* pb leaves room for the bar, which overflow-x would otherwise clip */}
      <ul className="group/sub flex w-max items-center gap-4 pt-1 pb-2">
        {items.map((item) => {
          const active = item.href === current;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className="group relative text-base text-nowrap text-foreground transition-opacity hover:opacity-80 sm:text-lg md:text-xl"
              >
                {item.label}
                <span
                  className={cn(
                    "absolute -bottom-1 left-0 h-1 transition-all duration-300 ease-in-out group-hover:w-full",
                    bar,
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
    </nav>
  );
}
