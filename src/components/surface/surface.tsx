import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

export const surfaceVariants = cva("rounded-sato-card", {
  variants: {
    tone: {
      base: "border border-sato-hairline bg-sato-base",
      elevated: "border border-sato-line bg-sato-elevated shadow-sato-card",
      recessed: "bg-sato-recessed",
    },
  },
  defaultVariants: {
    tone: "base",
  },
});

export interface SurfaceProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof surfaceVariants> {}

export const Surface = React.forwardRef<HTMLDivElement, SurfaceProps>(function Surface(
  { className, tone, ...props },
  ref,
) {
  return <div ref={ref} className={cn(surfaceVariants({ tone }), className)} {...props} />;
});
