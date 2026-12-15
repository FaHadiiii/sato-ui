import * as React from "react";
import { cn } from "../../lib/cn";
import { useFieldProps } from "../../lib/field-context";

export type InputAreaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

export const InputArea = React.forwardRef<HTMLTextAreaElement, InputAreaProps>(function InputArea(
  { className, rows = 3, ...props },
  ref,
) {
  const fieldProps = useFieldProps(props);

  return (
    <textarea
      ref={ref}
      rows={rows}
      className={cn(
        "min-h-20 w-full min-w-0 resize-y rounded-sato-control border border-sato-line bg-sato-base px-2.5 py-2 text-sm text-sato-ink",
        "placeholder:text-sato-ink-placeholder",
        "shadow-xs outline-none transition-colors",
        "focus-visible:border-sato-focus focus-visible:ring-2 focus-visible:ring-sato-focus/20",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "aria-invalid:border-sato-danger aria-invalid:ring-2 aria-invalid:ring-sato-danger/20",
        className,
      )}
      {...fieldProps}
    />
  );
});
