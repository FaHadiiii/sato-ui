import * as React from "react";
import { RiAlertFill, RiCheckboxCircleFill, RiErrorWarningFill, RiInformationFill } from "@remixicon/react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

export const bannerVariants = cva("flex items-start gap-2 rounded-sato-card px-3 py-2 text-sm text-sato-ink", {
  variants: {
    tone: {
      neutral: "bg-sato-elevated",
      info: "bg-sato-info-tint",
      success: "bg-sato-success-tint",
      warning: "bg-sato-warning-tint",
      danger: "bg-sato-danger-tint"
    },
  },
  defaultVariants: {
    tone: "neutral"
  },
});

export interface BannerProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof bannerVariants> {
}

const toneIcons = {
  neutral: { Icon: RiInformationFill, color: "text-sato-ink-subtle" },
  info: { Icon: RiInformationFill, color: "text-sato-info" },
  success: { Icon: RiCheckboxCircleFill, color: "text-sato-success" },
  warning: { Icon: RiAlertFill, color: "text-sato-warning" },
  danger: { Icon: RiErrorWarningFill, color: "text-sato-danger" },
};

export const Banner = React.forwardRef<HTMLDivElement, BannerProps>(
  function Banner({ className, tone, children, ...props }, ref) {
    const { Icon, color } = toneIcons[tone ?? "neutral"];
    return (
      <div ref={ref} role={tone === "danger" ? "alert" : undefined} className={cn(bannerVariants({ tone }), className)} {...props}>
        <Icon aria-hidden="true" className={cn("mt-0.5 size-4 shrink-0", color)} />
        {children}
      </div>
    );
  },
);
