import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

// A menu can add focus guards beside its trigger. Only join the actual controls.
export const buttonGroupVariants = cva(
  "isolate inline-flex [&>*:hover]:z-10 [&>*[data-popup-open]]:z-10 [&>*:focus-visible]:z-20",
  {
    variants: {
      orientation: {
        horizontal: [
          "flex-row",
          "[&>:is(button,a,[role=button])~:is(button,a,[role=button])]:-ms-px",
          "[&>:is(button,a,[role=button])~:is(button,a,[role=button])]:rounded-s-none",
          "[&>:is(button,a,[role=button]):has(~:is(button,a,[role=button]))]:rounded-e-none",
        ],
        vertical: [
          "flex-col items-stretch",
          "[&>:is(button,a,[role=button])~:is(button,a,[role=button])]:-mt-px",
          "[&>:is(button,a,[role=button])~:is(button,a,[role=button])]:rounded-t-none",
          "[&>:is(button,a,[role=button]):has(~:is(button,a,[role=button]))]:rounded-b-none",
        ],
      },
    },
    defaultVariants: { orientation: "horizontal" },
  },
);

export interface ButtonGroupProps
  extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof buttonGroupVariants> {}

export const ButtonGroup = React.forwardRef<HTMLDivElement, ButtonGroupProps>(function ButtonGroup(
  { className, orientation, ...props }, ref,
) {
  return <div ref={ref} role="group" className={cn(buttonGroupVariants({ orientation }), className)} {...props} />;
});
