import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { Collapsible as Base } from "@base-ui/react/collapsible";
import { RiArrowDownSLine } from "@remixicon/react";
import { Button } from "../button";

export const collapsibleVariants = cva("w-full rounded-sato-card border border-sato-line bg-sato-base text-sm text-sato-ink", {
  variants: { tone: { base: "", elevated: "bg-sato-elevated shadow-sato-card" } },
});

export interface CollapsibleProps extends Omit<Base.Root.Props, "className">, VariantProps<typeof collapsibleVariants> {
  trigger: React.ReactNode;
  className?: string;
}

export const Collapsible = React.forwardRef<HTMLDivElement, CollapsibleProps>(function Collapsible(
  { className, tone, trigger, children, ...props }, ref,
) {
  return (
    <Base.Root ref={ref} className={cn(collapsibleVariants({ tone }), className)} {...props}>
      <Base.Trigger render={<Button variant="ghost" />} className="group w-full justify-between">
        {trigger}<RiArrowDownSLine aria-hidden="true" className="group-data-[panel-open]:rotate-180" />
      </Base.Trigger>
      <Base.Panel className="border-t border-sato-line p-3">{children}</Base.Panel>
    </Base.Root>
  );
});
