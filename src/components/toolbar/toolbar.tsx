import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { Toolbar as Base } from "@base-ui/react/toolbar";
import { buttonVariants } from "../button";
import { inputClassName } from "../input";
import { useFieldProps } from "../../lib/field-context";

export const toolbarVariants = cva("inline-flex min-w-0 items-center gap-1 rounded-sato-control border border-sato-line bg-sato-elevated p-1");
export interface ToolbarProps extends Omit<Base.Root.Props, "className"> {
  className?: string;
}
export const Toolbar = React.forwardRef<HTMLDivElement, ToolbarProps>(function Toolbar(
  { className, orientation, ...props }, ref,
) {
  return <Base.Root ref={ref} orientation={orientation} className={cn(toolbarVariants(), orientation === "vertical" && "flex-col", className)} {...props} />;
});

export interface ToolbarButtonProps extends Omit<Base.Button.Props, "className">, Pick<VariantProps<typeof buttonVariants>, "size"> {
  className?: string;
}
export const ToolbarButton = React.forwardRef<HTMLButtonElement, ToolbarButtonProps>(function ToolbarButton(
  { className, size, ...props }, ref,
) {
  return <Base.Button ref={ref} className={cn(buttonVariants({ variant: "ghost", size }), "aria-disabled:opacity-50", className)} {...props} />;
});

export interface ToolbarInputProps extends Omit<Base.Input.Props, "className"> {
  className?: string;
}
export const ToolbarInput = React.forwardRef<HTMLInputElement, ToolbarInputProps>(function ToolbarInput(
  { className, ...props }, ref,
) {
  const fieldProps = useFieldProps(props);
  return <Base.Input ref={ref} className={cn(inputClassName, className)} {...fieldProps} />;
});

export type ToolbarSeparatorProps = Base.Separator.Props;
export const ToolbarSeparator = React.forwardRef<HTMLDivElement, ToolbarSeparatorProps>(function ToolbarSeparator(
  { className, ...props }, ref,
) {
  return <Base.Separator ref={ref} className={(state) => cn("self-stretch border-sato-line data-[orientation=vertical]:border-s data-[orientation=horizontal]:border-t", typeof className === "function" ? className(state) : className)} {...props} />;
});
