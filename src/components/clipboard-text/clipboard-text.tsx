import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { CopyAction, type CopyLabels } from "../../lib/copy-action";
import { Input } from "../input";
export type { CopyLabels } from "../../lib/copy-action";

export const clipboardTextVariants = cva("inline-flex min-w-0 max-w-full items-center gap-1 text-sato-ink rounded-sato-control border border-sato-line bg-sato-base", {
  variants: { size: { sm: "text-xs", md: "text-sm" } },
  defaultVariants: { size: "md" },
});

export interface ClipboardTextProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children">, VariantProps<typeof clipboardTextVariants> {
  text: string;
  inputLabel?: string;
  labels?: CopyLabels;
  disabled?: boolean;
}

export const ClipboardText = React.forwardRef<HTMLSpanElement, ClipboardTextProps>(function ClipboardText(
  { className, size, text, inputLabel = "Copyable text", labels, disabled, ...props }, ref,
) {
  return (
    <span ref={ref} className={cn(clipboardTextVariants({ size }), className)} {...props}>
      <Input aria-label={inputLabel} readOnly value={text} className="border-0 bg-transparent font-mono text-inherit shadow-none" />
      <CopyAction text={text} labels={labels} disabled={disabled} />
    </span>
  );
});
