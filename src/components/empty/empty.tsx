import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

export const emptyVariants = cva("flex w-full flex-col items-center gap-2 rounded-sato-card border border-dashed border-sato-line p-6 text-center text-sm text-sato-ink");

export interface EmptyProps extends React.HTMLAttributes<HTMLElement>, VariantProps<typeof emptyVariants> {
  heading: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
}

export const Empty = React.forwardRef<HTMLElement, EmptyProps>(
  function Empty({ className, heading, description, icon, children, ...props }, ref) {
    return <section ref={ref} className={cn(emptyVariants(), className)} {...props}>
      {icon && <span aria-hidden="true" className="text-sato-ink-subtle [&_svg]:size-5">{icon}</span>}
      <h3 className="font-medium text-sato-ink-strong">{heading}</h3>
      {description && <p className="text-sato-ink-subtle">{description}</p>}
      {children}
    </section>;
  },
);
