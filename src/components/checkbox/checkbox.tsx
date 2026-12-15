import * as React from "react";
import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { RiCheckLine, RiSubtractLine } from "@remixicon/react";
import { cn } from "../../lib/cn";
import { useFieldProps } from "../../lib/field-context";

type BaseCheckboxProps = React.ComponentPropsWithoutRef<typeof BaseCheckbox.Root>;

export type CheckboxProps = Omit<BaseCheckboxProps, "className"> & {
  className?: string;
  label?: React.ReactNode;
};

export const Checkbox = React.forwardRef<React.ComponentRef<typeof BaseCheckbox.Root>, CheckboxProps>(
  function Checkbox({ className, indeterminate, label, ...props }, ref) {
    const fieldProps = useFieldProps(props);
    const ariaLabel = fieldProps["aria-label"] ?? (typeof label === "string" ? label : undefined);

    const control = (
      <BaseCheckbox.Root
        ref={ref}
        indeterminate={indeterminate}
        className={(state) =>
          cn(
            "inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-sato-sm border bg-sato-base shadow-xs outline-none transition-colors",
            "focus-visible:ring-2 focus-visible:ring-sato-focus focus-visible:ring-offset-2 focus-visible:ring-offset-sato-canvas",
            state.checked || state.indeterminate
              ? "border-sato-accent-hover bg-sato-accent text-sato-accent-ink"
              : "border-sato-line",
            !state.disabled &&
              !state.checked &&
              !state.indeterminate &&
              "hover:border-sato-ink-inactive",
            state.disabled && "cursor-not-allowed opacity-50",
            className,
          )
        }
        {...fieldProps}
        aria-label={ariaLabel}
      >
        <BaseCheckbox.Indicator className="flex items-center justify-center">
          {indeterminate ? (
            <RiSubtractLine className="size-3" />
          ) : (
            <RiCheckLine className="size-3" />
          )}
        </BaseCheckbox.Indicator>
      </BaseCheckbox.Root>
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
