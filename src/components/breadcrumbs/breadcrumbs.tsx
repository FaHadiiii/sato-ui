import * as React from "react";
import { cva } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { RiArrowRightSLine } from "@remixicon/react";
import { Link } from "../link";

export const breadcrumbsVariants = cva("flex flex-wrap items-center gap-1 text-sm text-sato-ink-subtle");

export interface BreadcrumbItem {
  label: React.ReactNode;
  href?: string;
}
export interface BreadcrumbsProps extends React.ComponentPropsWithoutRef<"nav"> {
  items: readonly BreadcrumbItem[];
}

export const Breadcrumbs = React.forwardRef<HTMLElement, BreadcrumbsProps>(function Breadcrumbs(
  { items, className, ...props }, ref,
) {
  return (
    <nav ref={ref} aria-label="Breadcrumbs" {...props}>
      <ol className={cn(breadcrumbsVariants(), className)}>
        {items.map(({ label, href }, index) => {
          const current = index === items.length - 1;
          return (
            <li key={index} className="flex items-center gap-1">
              {index > 0 && <RiArrowRightSLine aria-hidden="true" className="size-4 shrink-0" />}
              {href ? <Link href={href} variant="subtle" aria-current={current ? "page" : undefined}>{label}</Link>
                : <span aria-current={current ? "page" : undefined}>{label}</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
});
