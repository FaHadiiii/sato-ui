import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { RiArrowDownLine, RiArrowRightLine } from "@remixicon/react";

export const flowVariants = cva("flex max-w-full items-center gap-2 overflow-auto p-1 text-sm text-sato-ink", {
  variants: { orientation: { vertical: "flex-col", horizontal: "flex-row" } },
  defaultVariants: { orientation: "vertical" },
});

export interface FlowStep {
  id: string;
  label: React.ReactNode;
}
export interface FlowStage {
  id: string;
  steps: readonly FlowStep[];
}
export interface FlowProps extends Omit<React.ComponentPropsWithoutRef<"ol">, "children">, VariantProps<typeof flowVariants> {
  stages: readonly FlowStage[];
}

export const Flow = React.forwardRef<HTMLOListElement, FlowProps>(function Flow(
  { stages, orientation, className, ...props }, ref,
) {
  const horizontal = orientation === "horizontal";
  const Arrow = horizontal ? RiArrowRightLine : RiArrowDownLine;

  return (
    <ol ref={ref} className={cn(flowVariants({ orientation }), className)} {...props}>
      {stages.map((stage, index) => (
        <li key={stage.id} className={cn("flex items-center gap-2", !horizontal && "flex-col")}>
          {index > 0 && <Arrow className="size-4 shrink-0 text-sato-ink-subtle" aria-hidden="true" />}
          <ul className={cn("flex flex-wrap justify-center gap-2", horizontal && "flex-col")} aria-label={stage.steps.length > 1 ? "Parallel steps" : undefined}>
            {stage.steps.map((step) => (
              <li key={step.id} className="rounded-sato-control border border-sato-line bg-sato-elevated px-3 py-1.5 shadow-xs">
                {step.label}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
});
