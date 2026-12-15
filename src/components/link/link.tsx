import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

export const linkVariants = cva("rounded-sato-sm text-sm underline-offset-4 outline-none hover:text-sato-ink-strong hover:no-underline focus-visible:ring-2 focus-visible:ring-sato-focus", {
  variants: {
    variant: {
      default: "text-sato-ink underline",
      subtle: "text-sato-ink-subtle"
    },
  },
  defaultVariants: {
    variant: "default"
  },
});

export interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement>, VariantProps<typeof linkVariants> {
}

export const Link = React.forwardRef<HTMLAnchorElement, LinkProps>(
  function Link({ className, variant, ...props }, ref) {
    return <a ref={ref} className={cn(linkVariants({ variant }), className)} {...props} />;
  },
);
