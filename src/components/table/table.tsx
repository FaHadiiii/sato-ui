import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { layerShellClassName } from "../../lib/layer";

export const tableVariants = cva("sato-layer-table w-full border-separate border-spacing-0 text-start text-sm text-sato-ink [&_caption]:px-3 [&_caption]:py-2 [&_caption]:text-start [&_caption]:text-sato-ink-subtle [&_td]:px-3 [&_th]:px-3 [&_th]:text-start [&_thead]:text-sato-ink-subtle [&>tbody>tr>*]:bg-sato-layer-panel", {
  variants: {
    density: { compact: "[&_td]:py-1.5 [&_th]:py-1.5", comfortable: "[&_td]:py-2.5 [&_th]:py-2.5" },
    striped: { true: "[&>tbody>tr:nth-child(even)>*]:bg-sato-layer-shell" },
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
    <div className={cn(layerShellClassName, "w-full overflow-x-auto", wrapperClassName)}>
      <table ref={ref} className={cn(tableVariants({ density, striped }), className)} {...props} />
    </div>
  );
});
