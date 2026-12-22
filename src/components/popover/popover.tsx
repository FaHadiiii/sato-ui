import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { Popover as Base } from "@base-ui/react/popover";
import { popupClassName } from "../../lib/overlay";
import { OverlayArrow, overlayArrowClassName } from "../../lib/overlay-arrow";

export const popoverVariants = cva(popupClassName, {
  variants: { spacing: { compact: "px-2 py-1", comfortable: "p-3" } },
  defaultVariants: { spacing: "comfortable" },
});

export interface PopoverProps extends Omit<Base.Root.Props, "children">, VariantProps<typeof popoverVariants> {
  children?: React.ReactNode;
  trigger?: React.ReactElement;
  /** What the popover sits beside. Defaults to the trigger. */
  anchor?: Base.Positioner.Props["anchor"];
  finalFocus?: Base.Popup.Props["finalFocus"];
  side?: Base.Positioner.Props["side"];
  align?: Base.Positioner.Props["align"];
  className?: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
}

export const Popover = React.forwardRef<HTMLDivElement, PopoverProps>(function Popover(
  { trigger, anchor, finalFocus, side = "bottom", align, className, spacing, title, description, children, ...props }, ref,
) {
  return (
    <Base.Root {...props}>
      {trigger && <Base.Trigger render={trigger} />}
      <Base.Portal>
        <Base.Positioner anchor={anchor} side={side} align={align} sideOffset={10} className="z-50">
          <Base.Popup ref={ref} finalFocus={finalFocus} className={cn(popoverVariants({ spacing }), "relative max-w-xs", className)}>
            <Base.Arrow className={overlayArrowClassName}><OverlayArrow /></Base.Arrow>
            {title != null && <Base.Title className="font-medium text-sato-ink-strong">{title}</Base.Title>}
            {description != null && <Base.Description className="text-sato-ink-subtle">{description}</Base.Description>}
            {children}
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  );
});
export type PopoverCloseProps = Base.Close.Props;
export const PopoverClose = Base.Close;
