import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

export const gridVariants = cva("grid grid-cols-1 gap-3", {
  variants: {
    columns: {
      one: "sm:grid-cols-1",
      two: "sm:grid-cols-2",
      three: "sm:grid-cols-2 lg:grid-cols-3",
      four: "sm:grid-cols-2 lg:grid-cols-4"
    },
  },
  defaultVariants: {
    columns: "three"
  },
});

export interface GridProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof gridVariants> {
}

export const Grid = React.forwardRef<HTMLDivElement, GridProps>(
  function Grid({ className, columns, ...props }, ref) {
    return <div ref={ref} className={cn(gridVariants({ columns }), className)} {...props} />;
  },
);
