import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { CopyAction, type CopyLabels } from "../../lib/copy-action";


export const inlineCopyTextVariants = cva("inline-flex min-w-0 max-w-full items-center gap-1 text-sato-ink ", {
  variants: { size: { sm: "text-xs", md: "text-sm" } },
  defaultVariants: { size: "md" },
});

export interface InlineCopyTextProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children">, VariantProps<typeof inlineCopyTextVariants> {
  children: string;
  labels?: CopyLabels;
  disabled?: boolean;
}

export const InlineCopyText = React.forwardRef<HTMLSpanElement, InlineCopyTextProps>(function InlineCopyText(
  { className, size, children: text, labels, disabled, ...props }, ref,
) {
  return (
    <span ref={ref} className={cn(inlineCopyTextVariants({ size }), className)} {...props}>
      <span className="min-w-0 break-all font-mono">{text}</span>
      <CopyAction text={text} labels={labels} disabled={disabled} />
    </span>
  );
});
