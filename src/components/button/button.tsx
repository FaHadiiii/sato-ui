import * as React from "react";
import { Button as BaseButton } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

export const buttonVariants = cva(
  [
    "group relative inline-flex shrink-0 select-none items-center justify-center gap-1.5 overflow-hidden whitespace-nowrap",
    "rounded-sato-control font-medium leading-none",
    "shadow-xs outline-none transition-colors duration-150",
    "focus-visible:ring-2 focus-visible:ring-sato-focus focus-visible:ring-offset-2 focus-visible:ring-offset-sato-canvas",
    "disabled:pointer-events-none disabled:opacity-50",
    "[&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        primary: "rounded-sato-card bg-sato-elevated text-sato-ink-strong ring-1 ring-sato-line",
        secondary: "bg-sato-base text-sato-ink ring-1 ring-sato-line hover:bg-sato-tint",
        ghost: "text-sato-ink shadow-none hover:bg-sato-tint",
        danger: "bg-sato-danger text-sato-danger-ink ring-1 ring-(--sato-button-ring)",
      },
      size: {
        sm: "h-7 px-2.5 text-xs [&_svg]:size-3.5",
        md: "h-8 px-3 text-sm [&_svg]:size-4",
        lg: "h-10 px-4 text-sm [&_svg]:size-4",
        icon: "size-8 p-0 [&_svg]:size-4",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export interface ButtonProps extends BaseButton.Props, VariantProps<typeof buttonVariants> {
  loading?: boolean;
}

type ButtonCssVars = React.CSSProperties & {
  "--sato-button-ring"?: string;
  "--sato-button-top"?: string;
  "--sato-button-top-hover"?: string;
  "--sato-button-bottom"?: string;
  "--sato-button-highlight"?: string;
};

function getEmphasisStyle(variant: ButtonProps["variant"]): ButtonCssVars | undefined {
  if (variant === "primary") {
    return {
      "--sato-button-top": "var(--sato-raised-top)",
      "--sato-button-bottom": "var(--sato-raised-bottom)",
      "--sato-button-top-hover": "color-mix(in oklch, var(--sato-elevated), var(--sato-ink) 20%)",
      "--sato-button-highlight": "color-mix(in oklch, var(--sato-ink), transparent 94%)",
    };
  }

  if (variant !== "danger") return undefined;
  const token = "var(--sato-danger)";

  return {
    "--sato-button-ring": `color-mix(in oklch, ${token}, black 12%)`,
    "--sato-button-top": `color-mix(in oklch, ${token}, white 15%)`,
    "--sato-button-top-hover": `color-mix(in oklch, ${token}, white 30%)`,
    "--sato-button-bottom": token,
    "--sato-button-highlight": `color-mix(in oklch, ${token}, white 35%)`,
  };
}

function Spinner() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="animate-spin">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export const Button = React.forwardRef<React.ComponentRef<typeof BaseButton>, ButtonProps>(
  function Button(
    { className, variant, size, loading = false, disabled, children, style, ...props },
    ref,
  ) {
    const resolvedVariant = variant ?? "primary";
    const isEmphasis = resolvedVariant === "primary" || resolvedVariant === "danger";
    const emphasisStyle = getEmphasisStyle(resolvedVariant);

    const content = (
      <>
        {loading && <Spinner />}
        {children}
      </>
    );

    return (
      <BaseButton
        ref={ref}
        className={(state) =>
          cn(
            buttonVariants({ variant, size }),
            typeof className === "function" ? className(state) : className,
          )
        }
        style={(state) => {
          const resolvedStyle = typeof style === "function" ? style(state) : style;
          return emphasisStyle ? { ...emphasisStyle, ...resolvedStyle } : resolvedStyle;
        }}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        data-loading={loading || undefined}
        {...props}
      >
        {isEmphasis ? (
          <>
            <span
              aria-hidden="true"
              className="absolute inset-0 rounded-[inherit] bg-linear-to-b from-(--sato-button-top) to-(--sato-button-bottom) shadow-[inset_0_1px_0_0_var(--sato-button-highlight)] group-hover:from-(--sato-button-top-hover)"
            />
            <span className="relative flex items-center gap-1.5">{content}</span>
          </>
        ) : (
          content
        )}
      </BaseButton>
    );
  },
);
