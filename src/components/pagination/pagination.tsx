import * as React from "react";
import { cva } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { Button } from "../button";

export const paginationVariants = cva("flex flex-wrap items-center gap-1.5");

export interface PaginationProps extends Omit<React.ComponentPropsWithoutRef<"nav">, "onChange"> {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  labels?: { previous?: string; next?: string; page?: (page: number) => string };
}

export const Pagination = React.forwardRef<HTMLElement, PaginationProps>(function Pagination(
  { page, pageCount, onPageChange, labels, className, ...props }, ref,
) {
  const count = Math.max(0, Math.trunc(pageCount));
  if (!Number.isFinite(count) || count === 0) return null;
  const current = Math.min(count, Math.max(1, Math.trunc(page) || 1));
  const pages = [...new Set([1, current - 1, current, current + 1, count])]
    .filter((number) => number >= 1 && number <= count).sort((a, b) => a - b);

  return (
    <nav ref={ref} aria-label="Pagination" className={cn(paginationVariants(), className)} {...props}>
      <Button variant="ghost" size="sm" disabled={current === 1} onClick={() => onPageChange(current - 1)}>{labels?.previous ?? "Previous"}</Button>
      {pages.map((number, index) => (
        <React.Fragment key={number}>
          {index > 0 && number - pages[index - 1] > 1 && <span aria-hidden="true">…</span>}
          <Button
            variant={number === current ? "primary" : "ghost"}
            size="sm"
            aria-label={labels?.page?.(number) ?? ("Page " + number)}
            aria-current={number === current ? "page" : undefined}
            onClick={() => { if (number !== current) onPageChange(number); }}
          >
            {number}
          </Button>
        </React.Fragment>
      ))}
      <Button variant="ghost" size="sm" disabled={current === count} onClick={() => onPageChange(current + 1)}>{labels?.next ?? "Next"}</Button>
    </nav>
  );
});
