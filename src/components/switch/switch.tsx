import * as React from "react";
import { Switch as BaseSwitch } from "@base-ui/react/switch";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { useFieldProps } from "../../lib/field-context";

export const switchVariants = cva(
  [
    "relative inline-flex shrink-0 cursor-pointer items-center rounded-sato-control p-0.5",
    "ring-1 outline-none transition-colors duration-150 ease-out",
    "focus-visible:ring-2 focus-visible:ring-sato-focus focus-visible:ring-offset-2 focus-visible:ring-offset-sato-canvas",
  ],
  {
    variants: {
      size: {
        sm: "h-4 w-8",
        md: "h-5 w-9",
        lg: "h-6 w-11",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

const thumbConfig = {
  sm: { thumb: "size-3", travel: "translate-x-4" },
  md: { thumb: "size-4", travel: "translate-x-4" },
  lg: { thumb: "size-5", travel: "translate-x-5" },
} as const;

type BaseSwitchProps = React.ComponentPropsWithoutRef<typeof BaseSwitch.Root>;

export interface SwitchProps extends Omit<BaseSwitchProps, "className">, VariantProps<typeof switchVariants> {
  className?: string;
}

export const Switch = React.forwardRef<React.ComponentRef<typeof BaseSwitch.Root>, SwitchProps>(
  function Switch({ className, size = "md", ...props }, ref) {
    const config = thumbConfig[size ?? "md"];
    const fieldProps = useFieldProps(props);

    return (
      <BaseSwitch.Root
        ref={ref}
        className={(state) =>
          cn(
            switchVariants({ size }),
            "ring-sato-line",
            state.checked
              ? "bg-sato-elevated bg-linear-to-b from-(--sato-raised-top) to-(--sato-raised-bottom) shadow-sato-card"
              : "bg-sato-recessed",
            state.disabled && "cursor-not-allowed opacity-50",
            className,
          )
        }
        {...fieldProps}
      >
        <BaseSwitch.Thumb
          className={(state) =>
            cn(
              "block rounded-sato-sm shadow-xs transition-transform duration-150 ease-out",
              config.thumb,
              state.checked ? cn(config.travel, "bg-sato-ink-strong") : "bg-sato-ink-subtle",
            )
          }
        />
      </BaseSwitch.Root>
    );
  },
);
