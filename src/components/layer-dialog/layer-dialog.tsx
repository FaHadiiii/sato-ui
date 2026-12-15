import * as React from "react";
import { Drawer as Base } from "@base-ui/react/drawer";
import { RiCloseLine } from "@remixicon/react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { layerPanelClassName } from "../../lib/layer";
import { dialogCloseClassName, dialogHeaderClassName, dialogShellClassName } from "../../lib/overlay";
import { Button } from "../button";

export const layerDialogVariants = cva(
  [dialogShellClassName, "flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-b-none translate-x-(--drawer-swipe-movement-x) translate-y-[calc(var(--drawer-swipe-movement-y)+var(--drawer-snap-point-offset,0px))] sm:rounded-b-sato-card"],
  {
    variants: {
      size: { sm: "sm:max-w-md", md: "sm:max-w-2xl", lg: "sm:max-w-4xl" },
      verticalAlign: { center: "sm:self-center", top: "sm:self-start" },
    },
    defaultVariants: { size: "md", verticalAlign: "center" },
  },
);

export interface LayerDialogProps extends Omit<Base.Root.Props, "children">, VariantProps<typeof layerDialogVariants> {
  children?: React.ReactNode;
  trigger?: React.ReactElement;
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  closeLabel?: string;
  dismissDisabled?: boolean;
  className?: string;
}

export const LayerDialog = React.forwardRef<HTMLDivElement, LayerDialogProps>(function LayerDialog(
  { trigger, title, description, actions, size, verticalAlign, closeLabel = "Close",
    dismissDisabled, className, children, onOpenChange, ...props }, ref,
) {
  return (
    <Base.Root {...props} onOpenChange={(open, details) => {
      if (!open && dismissDisabled && details.reason !== "none" && details.reason !== "imperative-action") details.cancel();
      onOpenChange?.(open, details);
    }}>
      {trigger && <Base.Trigger render={trigger} />}
      <Base.Portal>
        <Base.Backdrop className="fixed inset-0 z-50 bg-(--sato-shadow-color)" />
        <Base.Viewport className="fixed inset-0 z-50 grid items-end justify-items-center sm:p-4">
          <Base.Popup ref={ref} className={cn(layerDialogVariants({ size, verticalAlign }), className)}>
            <header className={dialogHeaderClassName}>
              <Base.Title className="text-base font-semibold text-sato-ink-strong">{title}</Base.Title>
              {description != null && <Base.Description className="mt-1 text-sato-ink-subtle">{description}</Base.Description>}
              <Base.Close render={<Button size="icon" variant="ghost" />} disabled={dismissDisabled}
                className={dialogCloseClassName} aria-label={closeLabel}>
                <RiCloseLine aria-hidden="true" />
              </Base.Close>
            </header>
            <div className={cn(layerPanelClassName, "flex min-h-0 flex-col")}>
              <Base.Content className="min-h-0 overflow-y-auto p-3">{children}</Base.Content>
              {actions != null && <footer className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-sato-line px-4 py-3">{actions}</footer>}
            </div>
          </Base.Popup>
        </Base.Viewport>
      </Base.Portal>
    </Base.Root>
  );
});

export type LayerDialogCloseProps = Base.Close.Props;
export const LayerDialogClose = Base.Close;
