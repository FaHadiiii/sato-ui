import * as React from "react";
import { cva } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { Slider as Base } from "@base-ui/react/slider";
import { FieldContext, useFieldProps } from "../../lib/field-context";

export const sliderVariants = cva("grid gap-3 text-sm text-sato-ink data-[disabled]:opacity-50", {
  variants: { orientation: { horizontal: "w-full min-w-24", vertical: "justify-items-center" } },
  defaultVariants: { orientation: "horizontal" },
});

const segmentCount = 32;

function SliderSegments({ min, max, values, orientation, dragging }: Base.Track.State) {
  const vertical = orientation === "vertical";
  const progress = values.map((value) => max > min ? (value - min) / (max - min) : 0);
  const lower = progress.length === 1 ? 0 : Math.min(...progress);
  const upper = Math.max(...progress);

  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 flex items-center gap-[clamp(1px,0.7%,4px)]", vertical && "flex-col-reverse")}
    >
      {Array.from({ length: segmentCount }, (_, index) => {
        const position = (index + 0.5) / segmentCount;
        const distance = Math.min(...progress.map((thumb) => Math.abs(thumb - position)));
        const extent = 24 + 70 * Math.exp(-((distance / 0.105) ** 2));
        const active = position >= lower && position <= upper;
        return (
          <span
            key={index}
            data-active={active || undefined}
            className={cn(
              "min-h-0 min-w-0 flex-1 rounded-full bg-sato-ink-subtle/65 motion-safe:transition-[height,width,background-color] motion-safe:duration-100 motion-safe:ease-out data-active:bg-sato-ink-strong",
              vertical
                ? "w-[24%] group-has-[:focus-visible]/slider-track:w-(--sato-slider-segment-size)"
                : "h-[24%] group-has-[:focus-visible]/slider-track:h-(--sato-slider-segment-size)",
              dragging && (vertical ? "w-(--sato-slider-segment-size)" : "h-(--sato-slider-segment-size)"),
            )}
            style={{ "--sato-slider-segment-size": extent + "%" } as React.CSSProperties}
          />
        );
      })}
    </div>
  );
}

export interface SliderProps extends Omit<Base.Root.Props, "className" | "children"> {
  className?: string;
  label?: React.ReactNode;
  showValue?: boolean;
  getThumbLabel?: (index: number) => string;
}

export const Slider = React.forwardRef<HTMLDivElement, SliderProps>(function Slider(
  { className, orientation = "horizontal", label, showValue, getThumbLabel, value, defaultValue, min = 0, ...props }, ref,
) {
  const field = React.useContext(FieldContext);
  const { id, "aria-label": ariaLabel, "aria-labelledby": labelledBy, "aria-describedby": describedBy,
    "aria-invalid": invalid, ...fieldProps } = useFieldProps(props);
  const initial = value ?? defaultValue ?? min;
  const thumbs = typeof initial === "number" ? [initial] : initial;
  const vertical = orientation === "vertical";

  return (
    <Base.Root ref={ref} min={min} orientation={orientation} value={value} defaultValue={value === undefined ? (defaultValue ?? min) : undefined}
      className={cn(sliderVariants({ orientation }), className)} aria-invalid={invalid} {...fieldProps}>
      {(label != null || showValue) && (
        <div className="flex justify-between gap-2">
          {label != null && <Base.Label className="text-sato-ink-subtle">{label}</Base.Label>}
          {showValue && <Base.Value className="ms-auto font-medium tabular-nums text-sato-ink-strong" />}
        </div>
      )}
      <Base.Control className={cn(
        "relative flex touch-none items-center rounded-sato-control has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-sato-focus has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-sato-canvas",
        vertical ? "h-56 w-12 justify-center" : "h-12 w-full",
      )}>
        <Base.Track
          className="group/slider-track size-full"
          render={({ children, ...trackProps }, state) => (
            <div {...trackProps}>
              <SliderSegments {...state} />
              {children}
            </div>
          )}
        >
          {thumbs.map((_, index) => (
            <Base.Thumb
              key={index}
              index={index}
              aria-label={getThumbLabel?.(index) ?? ariaLabel}
              aria-labelledby={labelledBy ?? (ariaLabel || getThumbLabel || label != null ? undefined : field?.labelId)}
              aria-describedby={describedBy}
              inputRef={(input) => {
                if (!input) return;
                if (id && index === 0) input.id = id;
                if (invalid != null) input.setAttribute("aria-invalid", String(invalid));
                else input.removeAttribute("aria-invalid");
              }}
              className={cn("size-5 outline-none", vertical ? "w-full" : "h-full")}
            />
          ))}
        </Base.Track>
      </Base.Control>
    </Base.Root>
  );
});
