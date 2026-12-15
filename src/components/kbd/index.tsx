import * as React from "react";
import { cn } from "../../lib/cn";

export type KbdProps = React.ComponentPropsWithoutRef<"kbd">;
export type KbdGroupProps = React.ComponentPropsWithoutRef<"span">;

export const Kbd = React.forwardRef<HTMLElement, KbdProps>(function Kbd({ className, ...props }, ref) {
  return <kbd ref={ref} className={cn("inline-flex h-5 min-w-5 items-center justify-center rounded-sato-sm border border-sato-line bg-sato-elevated px-1 font-sans text-xs font-medium text-sato-ink-subtle", className)} {...props} />;
});

export const KbdGroup = React.forwardRef<HTMLSpanElement, KbdGroupProps>(function KbdGroup({ className, ...props }, ref) {
  return <span ref={ref} className={cn("inline-flex items-center gap-1", className)} {...props} />;
});
