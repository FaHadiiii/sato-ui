import * as React from "react";
import { RiArrowDownSLine, RiMenu2Line } from "@remixicon/react";
import { cva } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { Link } from "../link";

export const tableOfContentsVariants = cva("grid gap-3 text-sm");

export interface TableOfContentsItem {
  id: string;
  label: React.ReactNode;
  href?: string;
  children?: readonly TableOfContentsItem[];
}
export interface TableOfContentsProps extends React.ComponentPropsWithoutRef<"nav"> {
  items: readonly TableOfContentsItem[];
  activeId?: string;
  collapsible?: boolean;
  defaultOpen?: boolean;
}

function ContentsList({ items, activeId }: Pick<TableOfContentsProps, "items" | "activeId">) {
  return (
    <ul className="sato-toc-list">
      {items.map((item) => (
        <li key={item.id}>
          <Link href={item.href ?? "#" + encodeURIComponent(item.id)} variant="subtle" aria-current={activeId === item.id ? "location" : undefined} className="sato-toc-link block ps-3.5 aria-[current=location]:font-medium aria-[current=location]:text-sato-ink-strong">
            {item.label}
          </Link>
          {!!item.children?.length && <ContentsList items={item.children} activeId={activeId} />}
        </li>
      ))}
    </ul>
  );
}

export const TableOfContents = React.forwardRef<HTMLElement, TableOfContentsProps>(function TableOfContents(
  { className, items, activeId, collapsible = false, defaultOpen = true, ...props }, ref,
) {
  const [open, setOpen] = React.useState(defaultOpen);
  const expanded = !collapsible || open;
  const panelId = React.useId();
  const trackRef = React.useRef<HTMLDivElement>(null);
  const guideRef = React.useRef<SVGPathElement>(null);
  const markerRef = React.useRef<SVGPathElement>(null);

  React.useLayoutEffect(() => {
    const track = trackRef.current;
    const guide = guideRef.current;
    const marker = markerRef.current;
    if (!track || !guide || !marker) return;

    const links = [...track.querySelectorAll<HTMLAnchorElement>(".sato-toc-link")];

    const update = () => {
      const bounds = track.getBoundingClientRect();
      const rtl = getComputedStyle(track).direction === "rtl";
      const activeLink = links.find((link) => link.getAttribute("aria-current") === "location");
      let previous: { x: number; end: number } | undefined;
      let distance = 0;
      let activeSegment: { offset: number; length: number } | undefined;

      const path = links.map((link) => {
        const row = link.getBoundingClientRect();
        const style = getComputedStyle(link);
        const x = (rtl ? row.right - 0.5 : row.left + 0.5) - bounds.left;
        const start = row.top - bounds.top + (parseFloat(style.paddingTop) || 0);
        const end = Math.max(start, row.bottom - bounds.top - (parseFloat(style.paddingBottom) || 0));

        if (previous) distance += Math.hypot(x - previous.x, start - previous.end);
        const length = end - start;
        if (link === activeLink) activeSegment = { offset: distance, length };
        distance += length;

        const command = previous ? "L" : "M";
        previous = { x, end };
        return `${command} ${x} ${start} V ${end}`;
      }).join(" ");

      guide.setAttribute("d", path);
      marker.setAttribute("d", path);

      if (!activeSegment) {
        marker.style.visibility = "hidden";
        return;
      }

      // Leave a gap before the active row and suppress any repeat after it.
      marker.style.strokeDasharray = `0px ${activeSegment.offset}px ${activeSegment.length}px ${distance}px`;
      marker.style.visibility = "visible";
    };

    update();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(update);
    observer.observe(track);
    links.forEach((link) => observer.observe(link));
    return () => observer.disconnect();
  }, [activeId, items, expanded]);

  return (
    <nav ref={ref} aria-label="Table of contents" className={cn(tableOfContentsVariants(), className)} {...props}>
      {collapsible ? (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((value) => !value)}
          className="flex w-full items-center gap-2 rounded-sato-control py-1 text-start text-sato-ink-subtle outline-none transition-colors hover:text-sato-ink focus-visible:ring-2 focus-visible:ring-sato-focus"
        >
          <RiMenu2Line aria-hidden="true" className="size-4 shrink-0" />
          <span className="flex-1">On this page</span>
          <RiArrowDownSLine aria-hidden="true" className={cn("size-4 shrink-0 motion-safe:transition-transform", open && "rotate-180")} />
        </button>
      ) : (
        <div className="flex items-center gap-2 text-sato-ink-subtle">
          <RiMenu2Line aria-hidden="true" className="size-4 shrink-0" />
          <span>On this page</span>
        </div>
      )}
      <div id={panelId} hidden={!expanded} ref={trackRef} className="sato-toc-track relative">
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" fill="none">
          <path ref={guideRef} stroke="var(--sato-hairline)" />
          <path ref={markerRef} className="sato-toc-marker" stroke="var(--sato-brand-red)" />
        </svg>
        <ContentsList items={items} activeId={activeId} />
      </div>
    </nav>
  );
});
