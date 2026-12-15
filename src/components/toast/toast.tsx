import { cva, type VariantProps } from "class-variance-authority";
import { Toast as Base } from "@base-ui/react/toast";
import { RiAlertFill, RiCheckboxCircleFill, RiCloseLine, RiErrorWarningFill, RiInformationFill } from "@remixicon/react";
import { cn } from "../../lib/cn";
import { Button } from "../button";

export const toastVariants = cva("flex items-start gap-2 rounded-sato-card bg-sato-overlay p-3 text-sm text-sato-ink shadow-lg outline-none focus-visible:ring-2 focus-visible:ring-sato-focus", {
  variants: {
    tone: {
      neutral: "[--sato-toast-icon:var(--sato-ink-subtle)]",
      success: "[--sato-toast-icon:var(--sato-success)]",
      warning: "[--sato-toast-icon:var(--sato-warning)]",
      error: "[--sato-toast-icon:var(--sato-danger)]",
      info: "[--sato-toast-icon:var(--sato-info)]",
    },
  },
  defaultVariants: { tone: "neutral" },
});
type ToastTone = VariantProps<typeof toastVariants>["tone"];

const toneIcons = {
  neutral: RiInformationFill,
  success: RiCheckboxCircleFill,
  warning: RiAlertFill,
  error: RiErrorWarningFill,
  info: RiInformationFill,
};

const stackViewportClassName = "fixed end-4 bottom-4 z-50 w-80 max-w-[calc(100vw-2rem)]";

const stackToastClassName = [
  "group absolute inset-x-0 bottom-0 z-[calc(1000-var(--toast-index))] w-full origin-bottom",
  "[--sato-toast-gap:0.5rem] [--sato-toast-peek:0.625rem]",
  "[--sato-toast-scale:calc(1-min(var(--toast-index),3)*0.05)]",
  "[--sato-toast-stack-height:var(--toast-frontmost-height,var(--toast-height))]",
  "[--sato-toast-y:calc(var(--toast-swipe-movement-y,0px)-var(--toast-index)*var(--sato-toast-peek)-(1-var(--sato-toast-scale))*var(--sato-toast-stack-height))]",
  "data-expanded:[--sato-toast-scale:1]",
  "data-expanded:[--sato-toast-y:calc(var(--toast-swipe-movement-y,0px)-var(--toast-offset-y)-var(--toast-index)*var(--sato-toast-gap))]",
  "h-(--sato-toast-stack-height) data-expanded:h-(--toast-height)",
  "after:absolute after:inset-x-0 after:top-full after:h-(--sato-toast-gap) after:content-['']",
  "[transform:translate(var(--toast-swipe-movement-x,0px),var(--sato-toast-y))_scale(var(--sato-toast-scale))]",
  "motion-safe:transition-[transform,opacity,height] motion-safe:duration-300 motion-safe:ease-out",
  "data-swiping:transition-none",
  "data-starting-style:opacity-0 data-ending-style:opacity-0 data-limited:pointer-events-none data-limited:opacity-0",
  "motion-safe:data-starting-style:[transform:translateY(1.25rem)]",
  "motion-safe:data-ending-style:[transform:translate(var(--toast-swipe-movement-x,0px),calc(var(--sato-toast-y)+1.25rem))_scale(var(--sato-toast-scale))]",
  "motion-safe:data-ending-style:data-[swipe-direction=right]:[transform:translate(110%,var(--sato-toast-y))]",
  "motion-safe:data-ending-style:data-[swipe-direction=down]:[transform:translateY(110%)]",
].join(" ");

const anchoredToastClassName = "motion-safe:transition-[translate,opacity] motion-safe:duration-200 motion-safe:ease-out data-starting-style:opacity-0 data-ending-style:opacity-0 motion-safe:data-starting-style:translate-y-2 motion-safe:data-ending-style:translate-y-2";

const stackedContentClassName = "data-behind:opacity-0 data-expanded:opacity-100 motion-safe:transition-opacity motion-safe:duration-200";

export interface ToastProviderProps extends Base.Provider.Props {
  closeLabel?: string;
  viewportLabel?: string;
  layout?: "stacked" | "anchored";
}
export type ToastProps = ToastProviderProps;
export const useToastManager = Base.useToastManager;
export const createToastManager = Base.createToastManager;

function ToastViewport({ closeLabel, viewportLabel, layout }: Required<Pick<ToastProviderProps, "closeLabel" | "viewportLabel" | "layout">>) {
  const { toasts } = Base.useToastManager();
  const stacked = layout === "stacked";
  return (
    <Base.Portal>
      <Base.Viewport aria-label={viewportLabel} className={stacked ? stackViewportClassName : undefined}>
        {toasts.map((toast) => {
          const type = toast.type;
          const tone: NonNullable<ToastTone> = type === "success" || type === "warning" || type === "error" || type === "info" ? type : "neutral";
          const Icon = toneIcons[tone];
          const notice = (
            <Base.Root
              key={toast.id}
              toast={toast}
              swipeDirection={stacked ? ["down", "right"] : undefined}
              className={cn(toastVariants({ tone }), stacked ? stackToastClassName : anchoredToastClassName)}
            >
              <Base.Content className={cn(
                "flex min-w-0 flex-1 gap-2",
                toast.description != null ? "items-start" : "items-center",
                stacked && stackedContentClassName,
              )}>
                <Icon aria-hidden="true" className={cn(
                  "size-4 shrink-0 text-(color:--sato-toast-icon)",
                  toast.description != null && "mt-0.5",
                )} />
                <div className="min-w-0 flex-1 break-words">
                  {toast.title != null && <Base.Title className="font-medium text-sato-ink-strong" />}
                  {toast.description != null && <Base.Description className="text-sato-ink-subtle" />}
                  {toast.actionProps && <Base.Action aria-hidden={false} render={<Button variant="secondary" size="sm" />} className="mt-2" />}
                </div>
                <Base.Close render={<Button variant="ghost" size="icon" />} aria-label={closeLabel} aria-hidden={false}>
                  <RiCloseLine aria-hidden="true" />
                </Base.Close>
              </Base.Content>
            </Base.Root>
          );
          return layout === "anchored" ? (
            <Base.Positioner key={toast.id} toast={toast} className="z-50 max-w-80">
              {notice}
            </Base.Positioner>
          ) : notice;
        })}
      </Base.Viewport>
    </Base.Portal>
  );
}

export function ToastProvider({ children, closeLabel = "Dismiss notification", viewportLabel = "Notifications", layout = "stacked", ...props }: ToastProviderProps) {
  return (
    <Base.Provider {...props}>
      {children}
      <ToastViewport closeLabel={closeLabel} viewportLabel={viewportLabel} layout={layout} />
    </Base.Provider>
  );
}

export const Toast = ToastProvider;
