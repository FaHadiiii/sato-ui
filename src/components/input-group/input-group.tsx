import * as React from "react";
import { cn } from "../../lib/cn";
import { useFieldProps } from "../../lib/field-context";

const groupClassName = "flex h-8 w-full min-w-0 items-center rounded-sato-control border border-sato-line bg-sato-base shadow-xs transition-colors";
const leadingClassName = "flex shrink-0 items-center ps-2.5 text-sato-ink-subtle [&_svg]:size-4";
const trailingClassName = "flex shrink-0 items-center pe-2.5 text-xs text-sato-ink-subtle [&_svg]:size-4";

export interface InputGroupProps extends React.InputHTMLAttributes<HTMLInputElement> {
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
}

export const InputGroup = React.forwardRef<HTMLInputElement, InputGroupProps>(function InputGroup(
  { leading, trailing, className, ...props },
  ref,
) {
  const fieldProps = useFieldProps(props);

  return (
    <div
      className={cn(
        groupClassName,
        "focus-within:border-sato-focus focus-within:ring-2 focus-within:ring-sato-focus/20",
        "has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-50",
        "has-[input[aria-invalid=true]]:border-sato-danger has-[input[aria-invalid=true]]:ring-2 has-[input[aria-invalid=true]]:ring-sato-danger/20",
        className,
      )}
    >
      {leading != null && (
        <span className={leadingClassName}>
          {leading}
        </span>
      )}
      <input
        ref={ref}
        className="h-full min-w-0 flex-1 bg-transparent px-2.5 text-sm text-sato-ink outline-none placeholder:text-sato-ink-placeholder disabled:cursor-not-allowed"
        {...fieldProps}
      />
      {trailing != null && (
        <span className={trailingClassName}>
          {trailing}
        </span>
      )}
    </div>
  );
});

export interface InputGroupTriggerProps extends React.ComponentPropsWithoutRef<"button"> {
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
}

export const InputGroupTrigger = React.forwardRef<HTMLButtonElement, InputGroupTriggerProps>(function InputGroupTrigger(
  { leading, trailing, children, className, ...props }, ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      className={cn(groupClassName, "text-start text-sm text-sato-ink-subtle hover:text-sato-ink-strong focus-visible:border-sato-focus focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sato-focus/20 disabled:cursor-not-allowed disabled:opacity-50", className)}
      {...props}
    >
      {leading != null && <span aria-hidden="true" className={leadingClassName}>{leading}</span>}
      <span className="min-w-0 flex-1 truncate px-2.5">{children}</span>
      {trailing != null && <span className={trailingClassName}>{trailing}</span>}
    </button>
  );
});
