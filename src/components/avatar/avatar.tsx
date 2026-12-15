import * as React from "react";
import { Avatar as Base } from "@base-ui/react/avatar";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

export const avatarVariants = cva(
  "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-sato-line bg-sato-elevated align-middle font-medium text-sato-ink-subtle",
  {
    variants: {
      size: {
        sm: "size-7 text-xs",
        md: "size-10 text-sm",
        lg: "size-14 text-xl",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export interface AvatarProps extends Omit<React.ComponentPropsWithoutRef<"span">, "children">, VariantProps<typeof avatarVariants> {
  src?: string;
  alt: string;
  fallback?: React.ReactNode;
}

export const Avatar = React.forwardRef<HTMLSpanElement, AvatarProps>(function Avatar(
  { src, alt, fallback, size, className, ...props }, ref,
) {
  const initials = alt.trim().split(/\s+/).slice(0, 2).map((word) => Array.from(word)[0]).join("").toUpperCase();

  return (
    <Base.Root
      ref={ref}
      role={alt ? "img" : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
      className={cn(avatarVariants({ size }), className)}
      {...props}
    >
      {src && <Base.Image src={src} alt="" className="absolute inset-0 size-full object-cover" />}
      <Base.Fallback aria-hidden="true" className="grid size-full place-items-center bg-linear-to-b from-(--sato-raised-top) to-(--sato-raised-bottom)">
        {fallback ?? initials}
      </Base.Fallback>
    </Base.Root>
  );
});
