import * as React from "react";
import { cn } from "../../lib/cn";
import { useFieldProps } from "../../lib/field-context";

export const inputClassName = [
  "h-8 w-full min-w-0 rounded-sato-control border border-sato-line bg-sato-base px-2.5 text-sm text-sato-ink",
  "placeholder:text-sato-ink-placeholder",
  "shadow-xs outline-none transition-colors",
  "focus-visible:border-sato-focus focus-visible:ring-2 focus-visible:ring-sato-focus/20",
  "disabled:cursor-not-allowed disabled:opacity-50",
  "aria-invalid:border-sato-danger aria-invalid:ring-2 aria-invalid:ring-sato-danger/20",
].join(" ");

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, type = "text", ...props },
  ref,
) {
  const fieldProps = useFieldProps(props);

  return <input ref={ref} type={type} className={cn(inputClassName, className)} {...fieldProps} />;
});
