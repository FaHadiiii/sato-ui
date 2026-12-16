import * as React from "react";
import { cn } from "../../lib/cn";

export interface BentoProps extends React.ComponentPropsWithoutRef<"div"> {
  columns?: 2 | 3 | 4;
}

const desktopColumns = {
  2: "lg:[--bento-columns:2]",
  3: "lg:[--bento-columns:3]",
  4: "lg:[--bento-columns:4]",
} as const;

export const Bento = React.forwardRef<HTMLDivElement, BentoProps>(function Bento(
  { columns = 4, className, ...props }, ref,
) {
  return (
    <div ref={ref} className={cn(
      "grid min-w-0 auto-rows-[minmax(7rem,auto)] grid-cols-[repeat(var(--bento-columns),minmax(0,1fr))] gap-3 [--bento-columns:1] sm:[--bento-columns:2]",
      desktopColumns[columns],
      className,
    )} {...props} />
  );
});

export interface BentoItemProps extends React.ComponentPropsWithoutRef<"div"> {
  colSpan?: 1 | 2 | 3 | 4;
  rowSpan?: 1 | 2;
}

const columnSpans = {
  1: "col-span-1",
  2: "[grid-column:span_min(2,var(--bento-columns,1))]",
  3: "[grid-column:span_min(3,var(--bento-columns,1))]",
  4: "[grid-column:span_min(4,var(--bento-columns,1))]",
} as const;

export const BentoItem = React.forwardRef<HTMLDivElement, BentoItemProps>(function BentoItem(
  { colSpan = 1, rowSpan = 1, className, ...props }, ref,
) {
  return (
    <div ref={ref} className={cn(
      "min-w-0",
      columnSpans[colSpan],
      rowSpan === 2 && "lg:row-span-2",
      className,
    )} {...props} />
  );
});
