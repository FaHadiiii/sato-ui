import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

export const skeletonLineVariants = cva("block w-full rounded-sato-sm bg-sato-tint motion-safe:animate-pulse", {
  variants: {
    size: {
      sm: "h-2",
      md: "h-3",
      lg: "h-4"
    },
  },
  defaultVariants: {
    size: "md"
  },
});

export interface SkeletonLineProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof skeletonLineVariants> {
}

export const SkeletonLine = React.forwardRef<HTMLSpanElement, SkeletonLineProps>(
  function SkeletonLine({ className, size, ...props }, ref) {
    return <span ref={ref} aria-hidden="true" className={cn(skeletonLineVariants({ size }), className)} {...props} />;
  },
);
