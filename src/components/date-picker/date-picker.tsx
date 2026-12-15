import * as React from "react";
import { RiArrowLeftSLine, RiArrowRightSLine } from "@remixicon/react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { FieldContext, useFieldProps } from "../../lib/field-context";
import { Button } from "../button";

export const datePickerVariants = cva("w-fit max-w-full rounded-sato-card border border-sato-line bg-sato-base p-2 text-sm text-sato-ink", {
  variants: { tone: { base: "", elevated: "bg-sato-elevated shadow-sato-card" } },
  defaultVariants: { tone: "base" },
});

export interface DateRange {
  from: Date;
  to?: Date;
}

interface CalendarProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange">, VariantProps<typeof datePickerVariants> {
  defaultMonth?: Date;
  min?: Date;
  max?: Date;
  isDateDisabled?: (date: Date) => boolean;
  disabled?: boolean;
  locale?: string;
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  labels?: { previousMonth?: string; nextMonth?: string };
}

type Selection<Mode extends string, Value> = {
  mode: Mode;
  selected?: Value | null;
  defaultSelected?: Value;
  onChange?: (selected: Value) => void;
};

export type DatePickerProps = CalendarProps & (
  | (Omit<Selection<"single", Date>, "mode"> & { mode?: "single" })
  | Selection<"multiple", readonly Date[]>
  | Selection<"range", DateRange>
);

function day(date: Date, offset = 0) {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  result.setDate(result.getDate() + offset);
  return result;
}

function monthStart(date: Date) {
  const result = day(date);
  result.setDate(1);
  return result;
}

function changeMonth(date: Date, offset: number) {
  const result = monthStart(date);
  result.setMonth(result.getMonth() + offset);
  const end = new Date(result);
  end.setMonth(end.getMonth() + 1, 0);
  result.setDate(Math.min(date.getDate(), end.getDate()));
  return result;
}

function sameDay(a: Date | undefined, b: Date) {
  return a != null && +day(a) === +b;
}

export const DatePicker = React.forwardRef<HTMLDivElement, DatePickerProps>(function DatePicker(props, ref) {
  const { className, tone, defaultMonth, min, max, disabled, isDateDisabled, locale, weekStartsOn = 0, labels,
    mode, selected, ...rest } = props;
  const { defaultSelected: _defaultSelected, onChange: _onChange, ...domProps } = rest;
  const [single, setSingle] = React.useState(props.mode == null || props.mode === "single" ? props.defaultSelected : undefined);
  const [multiple, setMultiple] = React.useState(props.mode === "multiple" ? props.defaultSelected : undefined);
  const [range, setRange] = React.useState(props.mode === "range" ? props.defaultSelected : undefined);
  const choice = selected === undefined ? (mode === "range" ? range : mode === "multiple" ? multiple : single) : selected;
  const today = day(new Date());
  const first = choice instanceof Date ? choice : choice && "from" in choice ? choice.from : choice?.[0];
  const [focusedDay, setFocusedDay] = React.useState(() => {
    const initialDay = day(defaultMonth ?? first ?? today);
    if (!defaultMonth && min && +initialDay < +day(min)) return day(min);
    if (!defaultMonth && max && +initialDay > +day(max)) return day(max);
    return initialDay;
  });
  const month = monthStart(focusedDay);
  const table = React.useRef<HTMLTableElement>(null);
  const focusAfterChange = React.useRef(false);
  const titleId = React.useId();
  const context = React.useContext(FieldContext);
  const { "aria-label": ariaLabel, "aria-labelledby": labelledBy, "aria-describedby": describedBy,
    "aria-invalid": invalid, ...field } = useFieldProps(domProps);
  const start = day(month, -((month.getDay() - weekStartsOn + 7) % 7));
  const monthLabel = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" });
  const fullLabel = new Intl.DateTimeFormat(locale, { dateStyle: "full" });
  const dayLabel = new Intl.DateTimeFormat(locale, { day: "numeric" });
  const shortWeekday = new Intl.DateTimeFormat(locale, { weekday: "short" });
  const longWeekday = new Intl.DateTimeFormat(locale, { weekday: "long" });
  const minimum = min ? +day(min) : -Infinity;
  const maximum = max ? +day(max) : Infinity;

  React.useLayoutEffect(() => {
    if (focusAfterChange.current) {
      focusAfterChange.current = false;
      table.current?.querySelector<HTMLButtonElement>('button[tabindex="0"]')?.focus();
    }
  }, [focusedDay]);

  function pick(date: Date) {
    if (disabled || +date < minimum || +date > maximum || isDateDisabled?.(date)) return;
    setFocusedDay(date);
    if (props.mode === "multiple") {
      const values = props.selected === undefined ? multiple ?? [] : props.selected ?? [];
      const next = values.some((value) => sameDay(value, date))
        ? values.filter((value) => !sameDay(value, date))
        : [...values, date];
      if (props.selected === undefined) setMultiple(next);
      props.onChange?.(next);
    } else if (props.mode === "range") {
      const value = props.selected === undefined ? range : props.selected;
      const next = value?.from && !value.to
        ? +date < +day(value.from) ? { from: date, to: value.from } : { from: value.from, to: date }
        : { from: date };
      if (props.selected === undefined) setRange(next);
      props.onChange?.(next);
    } else {
      if (props.selected === undefined) setSingle(date);
      props.onChange?.(date);
    }
  }

  function onDayKey(event: React.KeyboardEvent, date: Date) {
    const weekdayIndex = (date.getDay() - weekStartsOn + 7) % 7;
    let next: Date;
    switch (event.key) {
      case "ArrowLeft": next = day(date, -1); break;
      case "ArrowRight": next = day(date, 1); break;
      case "ArrowUp": next = day(date, -7); break;
      case "ArrowDown": next = day(date, 7); break;
      case "Home": next = day(date, -weekdayIndex); break;
      case "End": next = day(date, 6 - weekdayIndex); break;
      case "PageUp": next = changeMonth(date, event.shiftKey ? -12 : -1); break;
      case "PageDown": next = changeMonth(date, event.shiftKey ? 12 : 1); break;
      default: return;
    }
    event.preventDefault();
    focusAfterChange.current = true;
    setFocusedDay(next);
  }

  return (
    <div ref={ref} className={cn(datePickerVariants({ tone }), className)} {...field}>
      <div className="mb-1 flex items-center justify-between gap-2">
        <Button variant="ghost" size="icon" disabled={disabled || +day(month, -1) < minimum}
          aria-label={labels?.previousMonth ?? "Previous month"} onClick={() => setFocusedDay(changeMonth(focusedDay, -1))}>
          <RiArrowLeftSLine aria-hidden="true" />
        </Button>
        <span id={titleId} aria-live="polite" className="font-medium text-sato-ink-strong">{monthLabel.format(month)}</span>
        <Button variant="ghost" size="icon" disabled={disabled || +changeMonth(month, 1) > maximum}
          aria-label={labels?.nextMonth ?? "Next month"} onClick={() => setFocusedDay(changeMonth(focusedDay, 1))}>
          <RiArrowRightSLine aria-hidden="true" />
        </Button>
      </div>
      <table ref={table} role="grid" className="border-collapse" aria-label={ariaLabel} aria-labelledby={labelledBy ?? (ariaLabel ? undefined : context?.labelId ?? titleId)}
        aria-describedby={describedBy} aria-invalid={invalid} aria-disabled={disabled || undefined}
        aria-multiselectable={mode === "multiple" || mode === "range" ? true : undefined}>
        <thead><tr>
          {Array.from({ length: 7 }, (_, index) => {
            const date = day(start, index);
            return <th key={index} scope="col" abbr={longWeekday.format(date)} className="pb-1 text-xs font-normal text-sato-ink-subtle">{shortWeekday.format(date)}</th>;
          })}
        </tr></thead>
        <tbody>
          {Array.from({ length: 6 }, (_, row) => (
            <tr key={row}>
              {Array.from({ length: 7 }, (_, column) => {
                const date = day(start, row * 7 + column);
                const inRange = choice != null && "from" in choice && +date >= +day(choice.from) && +date <= +day(choice.to ?? choice.from);
                const startsBand = inRange && (column === 0 || sameDay(choice.from, date));
                const endsBand = inRange && (column === 6 || sameDay(choice.to ?? choice.from, date));
                const selectedDay = choice instanceof Date ? sameDay(choice, date)
                  : Array.isArray(choice) ? choice.some((value) => sameDay(value, date)) : inRange;
                const unavailable = !!(disabled || +date < minimum || +date > maximum || isDateDisabled?.(date));
                return (
                  <td key={column} role="gridcell" aria-selected={selectedDay} className="relative p-0.5">
                    {inRange && <span aria-hidden="true" className={cn(
                      "pointer-events-none absolute inset-x-0 inset-y-0.5 bg-sato-accent-tint",
                      startsBand && "rounded-s-sato-control",
                      endsBand && "rounded-e-sato-control",
                    )} />}
                    <Button variant={selectedDay && !inRange ? "primary" : "ghost"} size="icon"
                      className={cn(
                        "size-7 text-xs tabular-nums",
                        inRange && "text-sato-ink-strong hover:bg-transparent focus-visible:z-10 focus-visible:ring-inset",
                        date.getMonth() !== month.getMonth() && !selectedDay && "text-sato-ink-subtle",
                        unavailable && "opacity-50",
                      )}
                      aria-label={fullLabel.format(date)} aria-current={sameDay(today, date) ? "date" : undefined}
                      aria-disabled={unavailable || undefined} disabled={disabled}
                      tabIndex={sameDay(focusedDay, date) ? 0 : -1}
                      onKeyDown={(event) => onDayKey(event, date)} onClick={() => pick(date)}>
                      {dayLabel.format(date)}
                    </Button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
});
