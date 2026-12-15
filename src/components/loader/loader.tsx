import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

export const loaderVariants = cva("inline-flex shrink-0 items-center justify-center text-sato-ink-subtle", {
  variants: {
    size: {
      sm: "size-3.5",
      md: "size-5",
      lg: "size-7"
    },
  },
  defaultVariants: {
    size: "md"
  },
});

export interface LoaderProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof loaderVariants> {
  label?: string;
}

export const Loader = React.forwardRef<HTMLSpanElement, LoaderProps>(
  function Loader({ className, size, label = "Loading", ...props }, ref) {
    return <span ref={ref} role="status" aria-label={label} className={cn(loaderVariants({ size }), className)} {...props}><span aria-hidden="true" className="size-full rounded-full border-2 border-current border-r-transparent motion-safe:animate-spin" /></span>;
  },
);
