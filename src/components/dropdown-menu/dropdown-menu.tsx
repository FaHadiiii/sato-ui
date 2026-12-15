import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { Menu as Base } from "@base-ui/react/menu";
import { RiCheckLine } from "@remixicon/react";
import { optionClassName, popupClassName } from "../../lib/overlay";

export const dropdownMenuVariants = cva(popupClassName, {
  variants: { width: { fit: "min-w-40", trigger: "min-w-(--anchor-width)" } },
  defaultVariants: { width: "fit" },
});

export interface DropdownMenuProps extends Omit<Base.Root.Props, "children">, VariantProps<typeof dropdownMenuVariants> {
  children?: React.ReactNode;
  trigger: React.ReactElement;
  side?: Base.Positioner.Props["side"];
  align?: Base.Positioner.Props["align"];
  className?: string;
}

export const DropdownMenu = React.forwardRef<HTMLDivElement, DropdownMenuProps>(function DropdownMenu(
  { trigger, className, width, side, align = "start", children, ...props }, ref,
) {
  return (
    <Base.Root {...props}>
      <Base.Trigger render={trigger} />
      <Base.Portal>
        <Base.Positioner side={side} align={align} sideOffset={4} className="z-50">
          <Base.Popup ref={ref} className={cn(dropdownMenuVariants({ width }), "max-h-(--available-height) overflow-y-auto", className)}>
            {children}
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  );
});

export const dropdownMenuItemVariants = cva(optionClassName, {
  variants: { tone: { neutral: "", danger: "text-sato-danger" } },
});
export interface DropdownMenuItemProps extends Omit<Base.Item.Props, "className">, VariantProps<typeof dropdownMenuItemVariants> {
  className?: string;
}
export const DropdownMenuItem = React.forwardRef<HTMLElement, DropdownMenuItemProps>(function DropdownMenuItem(
  { className, tone, ...props }, ref,
) {
  return <Base.Item ref={ref} className={cn(dropdownMenuItemVariants({ tone }), className)} {...props} />;
});

export interface DropdownMenuCheckboxItemProps extends Omit<Base.CheckboxItem.Props, "className"> {
  className?: string;
}
export const DropdownMenuCheckboxItem = React.forwardRef<HTMLElement, DropdownMenuCheckboxItemProps>(function DropdownMenuCheckboxItem(
  { className, children, ...props }, ref,
) {
  return (
    <Base.CheckboxItem ref={ref} className={cn(optionClassName, "justify-between", className)} {...props}>
      {children}
      <Base.CheckboxItemIndicator><RiCheckLine aria-hidden="true" className="size-3.5" /></Base.CheckboxItemIndicator>
    </Base.CheckboxItem>
  );
});

export interface DropdownMenuRadioItemProps extends Omit<Base.RadioItem.Props, "className"> {
  className?: string;
}
export const DropdownMenuRadioItem = React.forwardRef<HTMLElement, DropdownMenuRadioItemProps>(function DropdownMenuRadioItem(
  { className, children, ...props }, ref,
) {
  return (
    <Base.RadioItem ref={ref} className={cn(optionClassName, "justify-between", className)} {...props}>
      {children}
      <Base.RadioItemIndicator><RiCheckLine aria-hidden="true" className="size-3.5" /></Base.RadioItemIndicator>
    </Base.RadioItem>
  );
});

export type DropdownMenuRadioGroupProps = Base.RadioGroup.Props;
export const DropdownMenuRadioGroup = Base.RadioGroup;
export type DropdownMenuSeparatorProps = Base.Separator.Props;
export const DropdownMenuSeparator = React.forwardRef<HTMLDivElement, DropdownMenuSeparatorProps>(function DropdownMenuSeparator(
  { className, ...props }, ref,
) {
  return <Base.Separator ref={ref} className={(state) => cn("my-1 border-t border-sato-line", typeof className === "function" ? className(state) : className)} {...props} />;
});
