import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { RiArrowRightSLine, RiFolder3Line, RiFolderOpenLine, RiSideBarLine } from "@remixicon/react";
import { Collapsible } from "@base-ui/react/collapsible";
import { cn } from "../../lib/cn";
import { Button } from "../button";

export const sidebarVariants = cva("flex min-h-0 flex-col overflow-auto bg-sato-base text-sm text-sato-ink", {
  variants: {
    variant: {
      sidebar: "border-e border-sato-line",
      floating: "rounded-sato-card border border-sato-line shadow-sato-card",
      inset: "rounded-sato-card bg-sato-recessed",
    },
  },
  defaultVariants: { variant: "sidebar" },
});

export interface SidebarProps extends React.ComponentPropsWithoutRef<"nav">, VariantProps<typeof sidebarVariants> {
  header?: React.ReactNode;
  footer?: React.ReactNode;
  collapsible?: boolean;
  peekable?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  containerClassName?: string;
  toggleLabels?: { expand: string; collapse: string };
}

export const Sidebar = React.forwardRef<HTMLElement, SidebarProps>(function Sidebar(
  { variant, className, header, footer, children, collapsible, peekable, open, defaultOpen = true,
    onOpenChange, containerClassName, toggleLabels, ...props }, ref,
) {
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen);
  const [hovered, setHovered] = React.useState(false);
  const [keyboardFocus, setKeyboardFocus] = React.useState(false);
  const contentId = React.useId();
  const expanded = !collapsible || (open ?? internalOpen);
  const state = expanded ? "expanded" : peekable && (hovered || keyboardFocus) ? "peeking" : "collapsed";

  function toggle() {
    setHovered(false);
    setKeyboardFocus(false);
    if (open === undefined) setInternalOpen(!expanded);
    onOpenChange?.(!expanded);
  }

  const navigation = (
    <nav
      ref={ref}
      data-state={state}
      className={cn(
        sidebarVariants({ variant }),
        "group/sidebar overflow-hidden",
        collapsible && "h-full w-[var(--sato-sidebar-width,15rem)]",
        collapsible && !expanded && "absolute inset-y-0 start-0 z-30",
        state === "collapsed" && "w-12",
        state === "peeking" && "shadow-lg",
        className,
      )}
      {...props}
    >
      {header != null && <div data-slot="sidebar-header" className="shrink-0 border-b border-sato-line px-4 py-3 group-data-[state=collapsed]/sidebar:px-1">{header}</div>}
      <div id={contentId} data-slot="sidebar-content" className="flex min-h-0 flex-1 flex-col gap-2 overflow-x-hidden overflow-y-auto p-2">{children}</div>
      {(footer != null || collapsible) && (
        <div data-slot="sidebar-footer" className="shrink-0 border-t border-sato-line p-2">
          {footer}
          {collapsible && (
            <Button variant="ghost" size="icon" aria-controls={contentId} aria-expanded={state !== "collapsed"}
              aria-label={expanded ? toggleLabels?.collapse ?? "Collapse sidebar" : toggleLabels?.expand ?? "Expand sidebar"}
              onClick={toggle}>
              <RiSideBarLine aria-hidden="true" />
            </Button>
          )}
        </div>
      )}
    </nav>
  );

  if (!collapsible) return navigation;

  return (
    <div
      className={cn("relative min-h-0", expanded ? "w-[var(--sato-sidebar-width,15rem)]" : "w-12", containerClassName)}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse" || event.pointerType === "pen") setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      onFocusCapture={(event) => setKeyboardFocus(event.target.matches(":focus-visible"))}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setKeyboardFocus(false);
      }}
    >
      {navigation}
    </div>
  );
});

export const sidebarItemVariants = cva(
  "flex min-h-8 min-w-0 items-center gap-2 rounded-sato-control px-2 py-1 text-start text-sm outline-none transition-colors hover:bg-sato-tint focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sato-focus [&_svg]:size-4 [&_svg]:shrink-0",
  { variants: { active: { true: "bg-sato-tint font-medium text-sato-ink-strong", false: "text-sato-ink-subtle hover:text-sato-ink" } }, defaultVariants: { active: false } },
);

export interface SidebarItemProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  active?: boolean;
  icon?: React.ReactNode;
}

export const SidebarItem = React.forwardRef<HTMLAnchorElement, SidebarItemProps>(function SidebarItem(
  { active, icon, className, children, ...props }, ref,
) {
  return (
    <a ref={ref} aria-current={active ? "page" : undefined} className={cn(sidebarItemVariants({ active }), "group-data-[state=collapsed]/sidebar:justify-center group-data-[state=collapsed]/sidebar:px-0", className)} {...props}>
      {icon && <span aria-hidden="true" className="flex">{icon}</span>}
      <span className={cn("min-w-0 truncate", icon && "group-data-[state=collapsed]/sidebar:sr-only")}>{children}</span>
    </a>
  );
});

export interface SidebarGroupProps extends React.ComponentPropsWithoutRef<"div"> {
  label?: React.ReactNode;
  icon?: React.ReactNode;
  collapsible?: boolean;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: Collapsible.Root.Props["onOpenChange"];
}

export const SidebarGroup = React.forwardRef<HTMLDivElement, SidebarGroupProps>(function SidebarGroup(
  { label, icon, collapsible, defaultOpen = true, open, onOpenChange, children, className, ...props }, ref,
) {
  const labelId = React.useId();
  const headingClass = "px-2 py-1 text-xs font-medium text-sato-ink-subtle";
  if (collapsible && label != null) {
    return (
      <Collapsible.Root ref={ref} defaultOpen={defaultOpen} open={open} onOpenChange={onOpenChange} className={className} {...props}>
        <Collapsible.Trigger className={cn(sidebarItemVariants(), "group/branch w-full group-data-[state=collapsed]/sidebar:justify-center group-data-[state=collapsed]/sidebar:px-0")}>
          {icon != null ? <span aria-hidden="true" className="flex shrink-0">{icon}</span> : (
            <>
              <RiFolder3Line aria-hidden="true" className="group-data-[panel-open]/branch:hidden" />
              <RiFolderOpenLine aria-hidden="true" className="hidden group-data-[panel-open]/branch:block" />
            </>
          )}
          <span className="flex-1 truncate group-data-[state=collapsed]/sidebar:sr-only">{label}</span>
          <RiArrowRightSLine aria-hidden="true" className="motion-safe:transition-transform group-data-[panel-open]/branch:rotate-90 group-data-[state=collapsed]/sidebar:hidden" />
        </Collapsible.Trigger>
        <Collapsible.Panel className="group-data-[state=collapsed]/sidebar:hidden">{children}</Collapsible.Panel>
      </Collapsible.Root>
    );
  }

  return (
    <div ref={ref} role={label != null ? "group" : undefined} aria-labelledby={label != null ? labelId : undefined} className={cn("grid gap-0.5", className)} {...props}>
      {label != null && <div id={labelId} className={headingClass}>{label}</div>}
      {children}
    </div>
  );
});

export type SidebarTreeProps = React.ComponentPropsWithoutRef<"ul">;

export const SidebarTree = React.forwardRef<HTMLUListElement, SidebarTreeProps>(function SidebarTree(
  { className, ...props }, ref,
) {
  return <ul ref={ref} className={cn(
    "sato-sidebar-tree ms-3.5 grid gap-y-[3px] ps-4 [&>li]:relative [&>li]:min-w-0",
    className,
  )} {...props} />;
});
