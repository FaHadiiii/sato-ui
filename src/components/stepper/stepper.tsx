import * as React from "react";
import { RiCheckLine } from "@remixicon/react";
import { cn } from "../../lib/cn";

export interface StepperItem {
  value: string;
  label: React.ReactNode;
  description?: React.ReactNode;
  disabled?: boolean;
}

export interface StepperProps extends Omit<React.ComponentPropsWithoutRef<"ol">, "children"> {
  steps: readonly StepperItem[];
  value: string;
  orientation?: "horizontal" | "vertical";
  variant?: "numbered" | "dots" | "segments" | "progress";
  onValueChange?: (value: string) => void;
}

export const Stepper = React.forwardRef<HTMLOListElement, StepperProps>(function Stepper(
  { steps, value, orientation = "horizontal", variant = "numbered", onValueChange, className, ...props }, ref,
) {
  const currentIndex = steps.findIndex((step) => step.value === value);
  const dots = variant === "dots";
  const segments = variant === "segments";
  const progress = variant === "progress";
  const bars = segments || progress;
  const vertical = !bars && orientation === "vertical";

  return (
    <>
      <ol ref={ref} className={cn("m-0 list-none p-0", vertical ? "grid" : "flex", segments && "gap-2", className)} {...props}>
        {steps.map((step, index) => {
          const current = index === currentIndex;
          const complete = index < currentIndex;
        const interactive = onValueChange != null && !progress;
        const hoverable = interactive && !step.disabled;
          const content = (
            <>
              <span aria-hidden="true" className={cn(
                "relative z-10 inline-flex shrink-0 items-center justify-center",
                bars && "h-1 w-full bg-sato-line",
                segments && "rounded-full",
                progress && "h-2",
                bars && (complete || current) && "bg-sato-ink-strong",
                !bars && !dots && "size-8 rounded-sato-control border border-sato-line bg-sato-base text-xs font-semibold tabular-nums",
                dots && "m-2 size-4 rounded-full border border-sato-line bg-sato-base",
                !bars && current && "border-sato-focus text-sato-ink-strong",
                dots && current && "border-2",
                !bars && complete && "bg-sato-tint text-sato-ink-strong",
                hoverable && !bars && "transition-colors group-hover:border-sato-focus group-hover:bg-sato-tint",
                hoverable && segments && !complete && !current && "transition-colors group-hover:bg-sato-ink-subtle",
              )}>
                {!bars && (complete ? <RiCheckLine className={dots ? "size-3" : "size-4"} /> : !dots && index + 1)}
              </span>
              <span className={cn("min-w-0 break-words", (dots || progress) && "sr-only")}>
                <span className={cn("block text-sm font-medium", current ? "text-sato-ink-strong" : "text-sato-ink")}>
                  {step.label}
                </span>
                {step.description != null && <span className="mt-0.5 block text-xs text-sato-ink-subtle">{step.description}</span>}
                {complete && <span className="sr-only"> (completed)</span>}
              </span>
            </>
          );
          const controlClassName = cn(
            "relative flex w-full min-w-0 gap-2 rounded-sato-control",
            vertical ? "items-start text-start" : "flex-col items-center text-center",
            !bars && !vertical && "px-1",
            segments && "items-start text-start",
          );

          return (
            <li key={step.value} aria-current={current ? "step" : undefined}
              className={cn("relative min-w-0", vertical ? "pb-5 last:pb-0" : "flex-1")}>
              {!bars && index < steps.length - 1 && (
                <span aria-hidden="true" className={cn(
                  "pointer-events-none absolute bg-sato-line",
                  complete && "bg-sato-ink-strong",
                  vertical ? "inset-bs-8 inset-be-0 start-[15px] w-px" : "inset-bs-[15px] start-1/2 h-px w-full",
                )} />
              )}
              {interactive ? (
                <button type="button" disabled={step.disabled} onClick={() => onValueChange?.(step.value)}
                  className={cn(controlClassName, "group cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-sato-focus disabled:cursor-not-allowed disabled:opacity-50")}>
                  {content}
                </button>
              ) : (
                <div className={controlClassName}>{content}</div>
              )}
            </li>
          );
        })}
      </ol>
      {progress && currentIndex >= 0 && (
        <p className="mt-2 text-center text-xs tabular-nums text-sato-ink-subtle">Step {currentIndex + 1} of {steps.length}</p>
      )}
    </>
  );
});
