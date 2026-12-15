import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

const red = "bg-sato-danger-tint text-sato-danger";
const green = "bg-sato-success-tint text-sato-success";
const orange = "bg-sato-warning-tint text-sato-warning";
const blue = "bg-sato-info-tint text-sato-info";
const primary = "bg-sato-accent text-sato-accent-ink";
const secondary = "border-sato-hairline bg-sato-tint text-sato-ink-subtle";

const badgeStyles = cva(
  "inline-flex w-fit items-center gap-1 rounded-sato-sm border border-transparent px-1.5 py-0.5 text-xs font-medium leading-none in-[a:hover]:ring-1 in-[a:hover]:ring-sato-focus",
  {
    variants: {
      variant: {
        primary,
        secondary,
        error: red,
        destructive: red,
        success: green,
        warning: orange,
        info: blue,
        outline: "border-solid border-sato-line bg-sato-base text-sato-ink",
        beta: "border-dashed border-sato-accent bg-sato-base text-sato-ink",
        red,
        green,
        orange,
        blue,
        neutral: "bg-sato-recessed text-sato-ink",
        "neutral-subtle": secondary,
        teal: "bg-sato-badge-teal text-sato-ink-inverse",
        "teal-subtle": "bg-sato-badge-teal-tint text-sato-badge-teal",
        purple: "bg-sato-badge-purple-tint text-sato-badge-purple",
        inverted: "bg-sato-ink-strong text-sato-ink-inverse",
        filled: "",
        ghost: "bg-transparent",
      },
      appearance: {
        filled: "",
        dot: "",
      },
      tone: {
        neutral: "",
        accent: "",
        danger: "",
        success: "",
        warning: "",
      },
    },
    compoundVariants: [
      { variant: "filled", tone: "neutral", className: secondary },
      { variant: "filled", tone: "accent", className: primary },
      { variant: "filled", tone: "danger", className: red },
      { variant: "filled", tone: "success", className: green },
      { variant: "filled", tone: "warning", className: orange },
      { variant: "ghost", tone: "neutral", className: "text-sato-ink-subtle" },
      { variant: "ghost", tone: "accent", className: "text-sato-ink" },
      { variant: "ghost", tone: "danger", className: "text-sato-danger" },
      { variant: "ghost", tone: "success", className: "text-sato-success" },
      { variant: "ghost", tone: "warning", className: "text-sato-warning" },
      { variant: "outline", tone: "accent", className: "border-sato-accent" },
      { variant: "outline", tone: "danger", className: "border-sato-danger text-sato-danger" },
      { variant: "outline", tone: "success", className: "border-sato-success text-sato-success" },
      { variant: "outline", tone: "warning", className: "border-sato-warning text-sato-warning" },
      { appearance: "dot", variant: ["success", "warning", "error", "neutral"], className: "border-sato-line bg-sato-base text-sato-ink" },
    ],
    defaultVariants: {
      variant: "primary",
      appearance: "filled",
      tone: "neutral",
    },
  },
);

export type BadgeVariant = NonNullable<VariantProps<typeof badgeStyles>["variant"]>;
export type BadgeAppearance = NonNullable<VariantProps<typeof badgeStyles>["appearance"]>;

export function badgeVariants({ variant, tone, ...props }: NonNullable<Parameters<typeof badgeStyles>[0]> = {}) {
  return badgeStyles({ ...props, tone, variant: variant ?? (tone == null ? "primary" : "filled") });
}

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {
  icon?: React.ReactElement | React.ElementType;
}

const dotColors: Partial<Record<BadgeVariant, string>> = {
  success: "bg-sato-success",
  warning: "bg-sato-warning",
  error: "bg-sato-danger",
  neutral: "bg-sato-ink-subtle",
};

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { className, tone, variant, appearance, icon, children, ...props },
  ref,
) {
  const style = variant ?? (tone == null ? "primary" : "filled");
  const dotColor = appearance === "dot" ? dotColors[style] : undefined;
  const graphic = icon
    ? React.isValidElement(icon) ? icon : React.createElement(icon as React.ElementType)
    : null;

  return (
    <span ref={ref} className={cn(badgeVariants({ tone, variant, appearance }), className)} {...props}>
      {dotColor && <span aria-hidden="true" className={cn("size-1.5 shrink-0 rounded-full", dotColor)} />}
      {appearance !== "dot" && graphic && <span aria-hidden="true" className="inline-flex shrink-0 [&_svg]:size-3">{graphic}</span>}
      {children}
    </span>
  );
});
