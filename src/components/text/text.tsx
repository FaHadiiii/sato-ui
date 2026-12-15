import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

export const textVariants = cva("", {
  variants: {
    tone: {
      default: "text-sato-ink",
      strong: "text-sato-ink-strong",
      subtle: "text-sato-ink-subtle"
    },
    size: {
      xs: "text-xs",
      sm: "text-sm",
      md: "text-base",
      lg: "text-lg"
    },
  },
  defaultVariants: {
    tone: "default",
    size: "sm"
  },
});

export interface TextProps extends React.HTMLAttributes<HTMLElement>, VariantProps<typeof textVariants> {
  as?: "span" | "p" | "div" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
}

export const Text = React.forwardRef<HTMLElement, TextProps>(
  function Text({ className, tone, size, as: Tag = "p", ...props }, ref) {
    const attachRef = React.useCallback((node: HTMLElement | null) => {
      if (typeof ref === "function") return ref(node);
      if (ref) ref.current = node;
    }, [ref]);
    return <Tag ref={attachRef} className={cn(textVariants({ tone, size }), className)} {...props} />;
  },
);
