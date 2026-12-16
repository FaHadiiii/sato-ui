import * as React from "react";
import { NavigationMenu as Base } from "@base-ui/react/navigation-menu";
import { RiArrowDownSLine } from "@remixicon/react";
import { cn } from "../../lib/cn";

const navigationControl = "rounded-sato-control text-sm outline-none transition-colors hover:bg-sato-tint hover:text-sato-ink-strong focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sato-focus";

export interface NavbarProps extends Omit<Base.Root.Props<string>, "className" | "orientation"> {
  className?: string;
  brand?: React.ReactNode;
  actions?: React.ReactNode;
  align?: Base.Positioner.Props["align"];
}

export function Navbar({ brand, actions, align = "center", className, children, ...props }: NavbarProps) {
  return (
    <Base.Root<string> className={cn("flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1", className)} {...props}>
      {brand != null && <div className="shrink-0">{brand}</div>}
      <Base.List className="m-0 flex min-w-0 list-none flex-wrap items-center gap-1 p-0">{children}</Base.List>
      {actions != null && <div className="ms-auto flex items-center gap-2">{actions}</div>}
      <Base.Portal>
        <Base.Positioner align={align} sideOffset={8} collisionPadding={8} className="z-50">
          <Base.Popup className="overflow-auto rounded-sato-card border border-sato-line bg-sato-elevated text-sato-ink shadow-sato-card [max-height:var(--available-height,80dvh)] [max-width:min(var(--available-width,100vw),calc(100vw-1rem))]">
            <Base.Viewport className="min-w-0" />
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  );
}

export const NavbarItem = Base.Item;
export type NavbarItemProps = Base.Item.Props;

export interface NavbarMenuProps {
  value?: string;
  label: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  triggerClassName?: string;
  disabled?: boolean;
}

export function NavbarMenu({ value, label, children, className, triggerClassName, disabled }: NavbarMenuProps) {
  return (
    <NavbarItem value={value}>
      <Base.Trigger disabled={disabled} className={cn(
        navigationControl,
        "group flex min-h-9 items-center gap-1 px-3 py-1.5 font-medium text-sato-ink-subtle data-popup-open:bg-sato-tint data-popup-open:text-sato-ink-strong data-disabled:opacity-50",
        triggerClassName,
      )}>
        {label}
        <RiArrowDownSLine aria-hidden="true" className="size-4 shrink-0 motion-safe:transition-transform group-data-popup-open:rotate-180" />
      </Base.Trigger>
      <Base.Content className={cn("p-2 data-ending-style:hidden", className)}>{children}</Base.Content>
    </NavbarItem>
  );
}

export interface NavbarLinkProps extends Omit<Base.Link.Props, "className"> {
  className?: string;
  icon?: React.ReactNode;
  description?: React.ReactNode;
}

export const NavbarLink = React.forwardRef<HTMLAnchorElement, NavbarLinkProps>(function NavbarLink(
  { icon, description, className, children, closeOnClick = true, "aria-describedby": describedBy, ...props }, ref,
) {
  const labelId = React.useId();
  const descriptionId = React.useId();
  const descriptionIds = description != null ? [describedBy, descriptionId].filter(Boolean).join(" ") : describedBy;

  return (
    <Base.Link ref={ref} closeOnClick={closeOnClick} aria-labelledby={description != null && props["aria-label"] == null ? labelId : undefined} aria-describedby={descriptionIds} className={cn(
      navigationControl,
      "flex min-h-9 min-w-0 items-start gap-2 px-3 py-2 text-sato-ink-subtle aria-[current=page]:font-medium aria-[current=page]:text-sato-ink-strong",
      className,
    )} {...props}>
      {icon != null && <span aria-hidden="true" className="mt-0.5 shrink-0 text-sato-ink [&>svg]:size-4">{icon}</span>}
      <span className="min-w-0">
        <span id={description != null ? labelId : undefined} className={description != null ? "block font-medium text-sato-ink-strong" : undefined}>{children}</span>
        {description != null && <span id={descriptionId} className="mt-0.5 block text-sm text-sato-ink-subtle">{description}</span>}
      </span>
    </Base.Link>
  );
});
