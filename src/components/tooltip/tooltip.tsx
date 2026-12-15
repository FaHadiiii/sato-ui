import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { Tooltip as Base } from "@base-ui/react/tooltip";
import { popupClassName } from "../../lib/overlay";
import { OverlayArrow, overlayArrowClassName } from "../../lib/overlay-arrow";

export const tooltipVariants = cva(popupClassName, {
  variants: { spacing: { compact: "px-2 py-1", comfortable: "p-3" } },
  defaultVariants: { spacing: "compact" },
});

export interface TooltipProps extends Omit<Base.Root.Props, "children">, VariantProps<typeof tooltipVariants> {
  children?: React.ReactNode;
  trigger: React.ReactElement;
  side?: Base.Positioner.Props["side"];
  align?: Base.Positioner.Props["align"];
  className?: string;
  disabled?: boolean;
}

export const Tooltip = React.forwardRef<HTMLDivElement, TooltipProps>(function Tooltip(
  { trigger, side = "top", align, className, spacing, disabled, children, open, defaultOpen, onOpenChange, ...props }, ref,
) {
  const id = React.useId();
  const [internal, setInternal] = React.useState(defaultOpen ?? false);
  const visible = open ?? internal;
  const describedBy = (trigger.props as React.AriaAttributes)["aria-describedby"];

  return (
    <Base.Root {...props} open={visible} onOpenChange={(next, details) => {
      onOpenChange?.(next, details);
      if (!details.isCanceled && open === undefined) setInternal(next);
    }}>
      <Base.Trigger render={trigger} disabled={disabled} aria-describedby={[describedBy, visible && id].filter(Boolean).join(" ") || undefined} />
      <Base.Portal>
        <Base.Positioner side={side} align={align} sideOffset={10} className="z-50">
          <Base.Popup ref={ref} role="tooltip" id={id} className={cn(tooltipVariants({ spacing }), "relative max-w-[min(20rem,var(--available-width))]", className)}>
            <Base.Arrow className={overlayArrowClassName}><OverlayArrow /></Base.Arrow>
            {children}
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  );
});
export type TooltipProviderProps = Base.Provider.Props;
export const TooltipProvider = Base.Provider;
