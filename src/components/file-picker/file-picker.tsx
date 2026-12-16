import * as React from "react";
import { cn } from "../../lib/cn";
import { Input, type InputProps } from "../input";

export type FilePickerProps = Omit<InputProps, "type" | "value" | "defaultValue">;

export const FilePicker = React.forwardRef<HTMLInputElement, FilePickerProps>(function FilePicker(
  { className, ...props }, ref,
) {
  return (
    <Input
      {...props}
      ref={ref}
      type="file"
      className={cn(
        "h-auto min-h-9 px-2 py-1 text-sato-ink-subtle",
        "file:me-2 file:rounded-sato-sm file:border-0 file:bg-sato-tint file:px-2 file:py-1 file:text-sm file:font-medium file:text-sato-ink-strong",
        className,
      )}
    />
  );
});
