import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

export const tableVariants = cva("w-full border-collapse text-start text-sm text-sato-ink [&_caption]:px-3 [&_caption]:py-2 [&_caption]:text-start [&_caption]:text-sato-ink-subtle [&_td]:px-3 [&_th]:px-3 [&_th]:text-start [&_thead]:bg-sato-elevated [&_thead]:text-sato-ink-strong [&_tr]:border-b [&_tr]:border-sato-line [&_tbody_tr:last-child]:border-b-0", {
  variants: {
    density: { compact: "[&_td]:py-1.5 [&_th]:py-1.5", comfortable: "[&_td]:py-2.5 [&_th]:py-2.5" },
    striped: { true: "[&_tbody_tr:nth-child(even)]:bg-sato-tint" },
  },
  defaultVariants: { density: "comfortable" },
});

export interface TableProps extends React.TableHTMLAttributes<HTMLTableElement>, VariantProps<typeof tableVariants> {
  wrapperClassName?: string;
}

export const Table = React.forwardRef<HTMLTableElement, TableProps>(function Table(
  { className, wrapperClassName, density, striped, ...props }, ref,
) {
  return (
    <div className={cn("w-full overflow-x-auto rounded-sato-card border border-sato-line bg-sato-base", wrapperClassName)}>
      <table ref={ref} className={cn(tableVariants({ density, striped }), className)} {...props} />
    </div>
  );
});
