import * as React from "react";
import { cva } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { Link } from "../link";

export const tableOfContentsVariants = cva("grid gap-2 text-sm");

export interface TableOfContentsItem {
  id: string;
  label: React.ReactNode;
  children?: readonly TableOfContentsItem[];
}
export interface TableOfContentsProps extends React.ComponentPropsWithoutRef<"nav"> {
  items: readonly TableOfContentsItem[];
  activeId?: string;
}

function ContentsList({ items, activeId }: Pick<TableOfContentsProps, "items" | "activeId">) {
  return (
    <ul className="grid gap-1 border-s border-sato-line ps-3">
      {items.map((item) => (
        <li key={item.id} className="grid gap-1">
          <Link href={("#" + encodeURIComponent(item.id))} variant="subtle" aria-current={activeId === item.id ? "location" : undefined} className="w-fit aria-current:font-medium aria-current:text-sato-ink-strong">
            {item.label}
          </Link>
          {!!item.children?.length && <ContentsList items={item.children} activeId={activeId} />}
        </li>
      ))}
    </ul>
  );
}

export const TableOfContents = React.forwardRef<HTMLElement, TableOfContentsProps>(function TableOfContents(
  { className, items, activeId, ...props }, ref,
) {
  return (
    <nav ref={ref} aria-label="Table of contents" className={cn(tableOfContentsVariants(), className)} {...props}>
      <ContentsList items={items} activeId={activeId} />
    </nav>
  );
});
