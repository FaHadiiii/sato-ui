import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { Meter as Base } from "@base-ui/react/meter";

export const meterVariants = cva("h-full rounded-full", {
  variants: { tone: { neutral: "bg-sato-accent", success: "bg-sato-success", warning: "bg-sato-warning", danger: "bg-sato-danger", info: "bg-sato-info" } },
  defaultVariants: { tone: "neutral" },
});

export interface MeterProps extends Omit<Base.Root.Props, "className" | "children">, VariantProps<typeof meterVariants> {
  label: React.ReactNode;
  customValue?: React.ReactNode;
  className?: string;
}

export const Meter = React.forwardRef<HTMLDivElement, MeterProps>(function Meter(
  { label, customValue, tone, className, ...props }, ref,
) {
  return (
    <Base.Root ref={ref} className={cn("grid w-full gap-1.5 text-sm text-sato-ink", className)} {...props}>
      <div className="flex justify-between gap-2">
        <Base.Label>{label}</Base.Label>
        <Base.Value className="text-sato-ink-subtle tabular-nums">{customValue == null ? undefined : () => customValue}</Base.Value>
      </div>
      <Base.Track className="h-2 overflow-hidden rounded-full bg-sato-recessed ring-1 ring-sato-line">
        <Base.Indicator className={meterVariants({ tone })} />
      </Base.Track>
    </Base.Root>
  );
});
