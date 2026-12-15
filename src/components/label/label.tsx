import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

export const labelVariants = cva("inline-flex w-fit gap-1 text-xs font-medium text-sato-ink-subtle");

export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement>, VariantProps<typeof labelVariants> {
}

export const Label = React.forwardRef<HTMLLabelElement, LabelProps>(
  function Label({ className, ...props }, ref) {
    return <label ref={ref} className={cn(labelVariants(), className)} {...props} />;
  },
);
