import * as React from "react";
import { Drawer as Base } from "@base-ui/react/drawer";
import { RiCloseLine } from "@remixicon/react";
import { cva } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { Button } from "../button";

const swipeDirection = { top: "up", right: "right", bottom: "down", left: "left" } as const;
export type SheetSide = keyof typeof swipeDirection;

export const sheetVariants = cva(
  "pointer-events-auto absolute flex min-w-0 flex-col overflow-hidden border-sato-line bg-sato-overlay text-sm text-sato-ink shadow-lg outline-none translate-x-(--drawer-swipe-movement-x) translate-y-(--drawer-swipe-movement-y) motion-safe:transition-[translate] motion-safe:duration-200 motion-safe:ease-out data-swiping:transition-none",
  {
    variants: {
      side: {
        right: "inset-y-0 right-0 w-full max-w-sm rounded-l-sato-card border-l data-starting-style:translate-x-full data-ending-style:translate-x-full",
        left: "inset-y-0 left-0 w-full max-w-sm rounded-r-sato-card border-r data-starting-style:-translate-x-full data-ending-style:-translate-x-full",
        top: "inset-x-0 top-0 max-h-[85dvh] rounded-b-sato-card border-b data-starting-style:-translate-y-full data-ending-style:-translate-y-full",
        bottom: "inset-x-0 bottom-0 max-h-[85dvh] rounded-t-sato-card border-t data-starting-style:translate-y-full data-ending-style:translate-y-full",
      },
    },
    defaultVariants: { side: "right" },
  },
);

export interface SheetProps extends Omit<Base.Root.Props, "children" | "swipeDirection" | "snapPoints" | "snapPoint" | "defaultSnapPoint" | "onSnapPointChange" | "snapToSequentialPoints"> {
  side?: SheetSide;
  title: React.ReactNode;
  description?: React.ReactNode;
  trigger?: React.ReactElement;
  children?: React.ReactNode;
  actions?: React.ReactNode;
  closeLabel?: string;
  className?: string;
  initialFocus?: Base.Popup.Props["initialFocus"];
  finalFocus?: Base.Popup.Props["finalFocus"];
}

export const Sheet = React.forwardRef<HTMLDivElement, SheetProps>(function Sheet(
  { side = "right", title, description, trigger, children, actions, closeLabel = "Close",
    className, initialFocus, finalFocus, ...props }, ref,
) {
  return (
    <Base.Root {...props} swipeDirection={swipeDirection[side]}>
      {trigger && <Base.Trigger render={trigger} />}
      <Base.Portal>
        <Base.Backdrop className="fixed inset-0 z-50 bg-(--sato-shadow-color) motion-safe:transition-opacity motion-safe:duration-200 data-starting-style:opacity-0 data-ending-style:opacity-0" />
        <Base.Viewport className="pointer-events-none fixed inset-0 z-50">
          <Base.Popup
            ref={ref}
            initialFocus={initialFocus}
            finalFocus={finalFocus}
            data-side={side}
            className={cn(sheetVariants({ side }), className)}
          >
            <header className="relative shrink-0 border-b border-sato-hairline p-4 pe-12">
              <Base.Title className="text-base font-semibold text-sato-ink-strong">{title}</Base.Title>
              {description != null && <Base.Description className="mt-1 text-sato-ink-subtle">{description}</Base.Description>}
              <Base.Close render={<Button size="icon" variant="ghost" />} className="absolute end-2 top-2" aria-label={closeLabel}>
                <RiCloseLine aria-hidden="true" />
              </Base.Close>
            </header>
            <Base.Content className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">{children}</Base.Content>
            {actions != null && <footer className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-sato-hairline p-4">{actions}</footer>}
          </Base.Popup>
        </Base.Viewport>
      </Base.Portal>
    </Base.Root>
  );
});

export type SheetCloseProps = Base.Close.Props;
export const SheetClose = Base.Close;
