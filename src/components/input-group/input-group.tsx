import * as React from "react";
import { cn } from "../../lib/cn";
import { useFieldProps } from "../../lib/field-context";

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
        "flex h-8 w-full min-w-0 items-center rounded-sato-control border border-sato-line bg-sato-base shadow-xs transition-colors",
        "focus-within:border-sato-focus focus-within:ring-2 focus-within:ring-sato-focus/20",
        "has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-50",
        "has-[input[aria-invalid=true]]:border-sato-danger has-[input[aria-invalid=true]]:ring-2 has-[input[aria-invalid=true]]:ring-sato-danger/20",
        className,
      )}
    >
      {leading != null && (
        <span className="flex shrink-0 items-center pl-2.5 text-sato-ink-subtle [&_svg]:size-4">
          {leading}
        </span>
      )}
      <input
        ref={ref}
        className="h-full min-w-0 flex-1 bg-transparent px-2.5 text-sm text-sato-ink outline-none placeholder:text-sato-ink-placeholder disabled:cursor-not-allowed"
        {...fieldProps}
      />
      {trailing != null && (
        <span className="flex shrink-0 items-center pr-2.5 text-xs text-sato-ink-subtle [&_svg]:size-4">
          {trailing}
        </span>
      )}
    </div>
  );
});
