import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { RiCloseLine } from "@remixicon/react";
import { layerPanelClassName } from "../../lib/layer";
import { dialogCloseClassName, dialogHeaderClassName, dialogShellClassName } from "../../lib/overlay";
import { Button } from "../button";

export const dialogVariants = cva(dialogShellClassName, {
  variants: {
    size: { sm: "max-w-sm", md: "max-w-md", lg: "max-w-lg" },
  },
  defaultVariants: { size: "md" },
});

export interface DialogProps extends Omit<BaseDialog.Root.Props, "children">, VariantProps<typeof dialogVariants> {
  children?: React.ReactNode;
  trigger?: React.ReactElement;
  title: React.ReactNode;
  description?: React.ReactNode;
  className?: string;
  closeLabel?: string;
  initialFocus?: BaseDialog.Popup.Props["initialFocus"];
  finalFocus?: BaseDialog.Popup.Props["finalFocus"];
}

export const Dialog = React.forwardRef<HTMLDivElement, DialogProps>(function Dialog(
  { trigger, title, description, className, size, initialFocus, finalFocus, closeLabel = "Close", children, ...props }, ref,
) {
  return (
    <BaseDialog.Root {...props}>
      {trigger && <BaseDialog.Trigger render={trigger} />}
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className="fixed inset-0 z-50 bg-(--sato-shadow-color)" />
        <BaseDialog.Viewport className="fixed inset-0 z-50 grid place-items-center overflow-y-auto p-4">
          <BaseDialog.Popup ref={ref} initialFocus={initialFocus} finalFocus={finalFocus} className={cn(dialogVariants({ size }), "w-full", className)}>
            <header className={dialogHeaderClassName}>
              <BaseDialog.Title className="text-base font-semibold text-sato-ink-strong">{title}</BaseDialog.Title>
              {description != null && <BaseDialog.Description className="mt-1 text-sato-ink-subtle">{description}</BaseDialog.Description>}
              <BaseDialog.Close render={<Button variant="ghost" size="icon" />} className={dialogCloseClassName} aria-label={closeLabel}>
                <RiCloseLine aria-hidden="true" />
              </BaseDialog.Close>
            </header>
            <div className={cn(layerPanelClassName, "p-3")}>{children}</div>
          </BaseDialog.Popup>
        </BaseDialog.Viewport>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
});

export type DialogCloseProps = BaseDialog.Close.Props;
export const DialogClose = BaseDialog.Close;
