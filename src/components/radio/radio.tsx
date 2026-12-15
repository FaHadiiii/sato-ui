import * as React from "react";
import { Radio as BaseRadio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { cn } from "../../lib/cn";

type BaseRadioProps = React.ComponentPropsWithoutRef<typeof BaseRadio.Root>;

export type RadioProps = Omit<BaseRadioProps, "className"> & {
  className?: string;
  label?: React.ReactNode;
};

export const Radio = React.forwardRef<React.ComponentRef<typeof BaseRadio.Root>, RadioProps>(
  function Radio({ className, label, ...props }, ref) {
    const ariaLabel = props["aria-label"] ?? (typeof label === "string" ? label : undefined);

    const control = (
      <BaseRadio.Root
        ref={ref}
        className={(state) =>
          cn(
            "inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-full border bg-sato-base shadow-xs outline-none transition-colors",
            "focus-visible:ring-2 focus-visible:ring-sato-focus focus-visible:ring-offset-2 focus-visible:ring-offset-sato-canvas",
            state.checked
              ? "border-sato-accent-hover bg-sato-accent text-sato-accent-ink"
              : "border-sato-line",
            !state.disabled && !state.checked && "hover:border-sato-ink-inactive",
            state.disabled && "cursor-not-allowed opacity-50",
            className,
          )
        }
        {...props}
        aria-label={ariaLabel}
      >
        <BaseRadio.Indicator className="flex items-center justify-center">
          <span className="size-1.5 rounded-full bg-sato-accent-ink" />
        </BaseRadio.Indicator>
      </BaseRadio.Root>
    );

    if (label == null) return control;

    return (
      <label className="inline-flex w-fit cursor-pointer items-center gap-2.5 text-sm text-sato-ink">
        {control}
        <span>{label}</span>
      </label>
    );
  },
);

type BaseRadioGroupProps = React.ComponentPropsWithoutRef<typeof BaseRadioGroup>;

export type RadioGroupProps = Omit<BaseRadioGroupProps, "className"> & {
  className?: string;
};

export const RadioGroup = React.forwardRef<
  React.ComponentRef<typeof BaseRadioGroup>,
  RadioGroupProps
>(function RadioGroup({ className, ...props }, ref) {
  return <BaseRadioGroup ref={ref} className={cn("grid gap-2.5", className)} {...props} />;
});
