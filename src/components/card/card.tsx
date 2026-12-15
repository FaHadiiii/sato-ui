import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { layerPanelClassName, layerShellClassName } from "../../lib/layer";

export const cardVariants = cva("min-w-0 text-sm text-sato-ink", {
  variants: {
    variant: {
      layered: layerShellClassName,
      outline: "rounded-sato-card border border-sato-line bg-sato-base",
      elevated: "rounded-sato-card border border-sato-line bg-sato-elevated shadow-sato-card",
      recessed: "rounded-sato-card border border-transparent bg-sato-recessed",
    },
  },
  defaultVariants: { variant: "layered" },
});

export interface CardProps extends React.ComponentPropsWithoutRef<"article">, VariantProps<typeof cardVariants> {
  heading?: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  footer?: React.ReactNode;
}

export const Card = React.forwardRef<HTMLElement, CardProps>(function Card(
  { variant = "layered", heading, description, actions, footer, children, className, ...props }, ref,
) {
  const titleId = React.useId();
  const layered = variant == null || variant === "layered";
  return (
    <article ref={ref} aria-labelledby={heading != null ? titleId : undefined} className={cn(cardVariants({ variant }), className)} {...props}>
      {(heading != null || description != null || actions != null) && (
        <header className={cn("flex items-start justify-between gap-3", layered ? "px-3 py-2" : "px-4 pt-4")}>
          <div className="min-w-0">
            {heading != null && <h3 id={titleId} className="font-semibold text-sato-ink-strong">{heading}</h3>}
            {description != null && <p className="mt-0.5 text-sato-ink-subtle">{description}</p>}
          </div>
          {actions != null && <div className="shrink-0">{actions}</div>}
        </header>
      )}
      <div className={cn("min-w-0", layered && layerPanelClassName)}>
        {children != null && <div className="p-4">{children}</div>}
        {footer != null && <footer className="border-t border-sato-line px-4 py-3">{footer}</footer>}
      </div>
    </article>
  );
});
