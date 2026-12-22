import * as React from "react";
import { RiArrowLeftSLine, RiArrowRightSLine } from "@remixicon/react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { changeMonth, day, monthStart, sameDay } from "../../lib/date";
import { FieldContext, useFieldProps } from "../../lib/field-context";
import { Button } from "../button";
import { Select } from "../select";

export const datePickerVariants = cva("w-fit max-w-full rounded-sato-card border border-sato-line bg-sato-base p-3 text-sm text-sato-ink", {
  variants: { tone: { base: "", elevated: "bg-sato-elevated shadow-sato-card" } },
  defaultVariants: { tone: "base" },
});

const captionSelectClassName = "h-7 w-fit gap-1 border-transparent bg-transparent px-1.5 text-xs shadow-none hover:bg-sato-tint";

export interface DateRange {
  from: Date;
  to?: Date;
}

interface CalendarProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange">, VariantProps<typeof datePickerVariants> {
  defaultMonth?: Date;
  month?: Date;
  onMonthChange?: (month: Date) => void;
  numberOfMonths?: number;
  footer?: React.ReactNode;
  /** Adds a small mark below a day, such as a dot. The label is read after the date. Must not contain interactive elements. */
  dayMarker?: (date: Date) => { content: React.ReactNode; label?: string } | undefined;
  min?: Date;
  max?: Date;
  isDateDisabled?: (date: Date) => boolean;
  disabled?: boolean;
  locale?: string;
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  labels?: {
    previousMonth?: string;
    nextMonth?: string;
    month?: string;
    year?: string;
  };
}

type Selection<Mode extends string, Value> = {
  mode: Mode;
  selected?: Value | null;
  defaultSelected?: Value;
  onChange?: (selected: Value) => void;
};

export type DatePickerProps = CalendarProps & (
  | (Omit<Selection<"single", Date>, "mode"> & {
    mode?: "single";
    minSelected?: never;
    maxSelected?: never;
    minNights?: never;
    maxNights?: never;
    excludeDisabled?: never;
  })
  | (Selection<"multiple", readonly Date[]> & {
    minSelected?: number;
    maxSelected?: number;
    minNights?: never;
    maxNights?: never;
    excludeDisabled?: never;
  })
  | (Selection<"range", DateRange> & {
    minNights?: number;
    maxNights?: number;
    excludeDisabled?: boolean;
    minSelected?: never;
    maxSelected?: never;
  })
);

function monthOffset(from: Date, to: Date) {
  return (to.getFullYear() - from.getFullYear()) * 12 + to.getMonth() - from.getMonth();
}

function calendarDayNumber(date: Date) {
  const utc = new Date(0);
  utc.setUTCFullYear(date.getFullYear(), date.getMonth(), date.getDate());
  return +utc / 86_400_000;
}

export const DatePicker = React.forwardRef<HTMLDivElement, DatePickerProps>(function DatePicker(props, ref) {
  const {
    className, tone, defaultMonth, min, max, disabled, isDateDisabled, locale, weekStartsOn = 0, labels,
    mode, selected, month: controlledMonth, onMonthChange, numberOfMonths = 1, footer, dayMarker,
    defaultSelected: _defaultSelected, onChange: _onChange, minSelected: _minSelected, maxSelected: _maxSelected,
    minNights: _minNights, maxNights: _maxNights, excludeDisabled: _excludeDisabled, ...domProps
  } = props;
  const [single, setSingle] = React.useState(props.mode == null || props.mode === "single" ? props.defaultSelected : undefined);
  const [multiple, setMultiple] = React.useState(props.mode === "multiple" ? props.defaultSelected : undefined);
  const [range, setRange] = React.useState(props.mode === "range" ? props.defaultSelected : undefined);
  const choice = selected === undefined ? (mode === "range" ? range : mode === "multiple" ? multiple : single) : selected;
  const today = day(new Date());
  const first = choice instanceof Date ? choice : choice && "from" in choice ? choice.from : choice?.[0];
  const [focusedDay, setFocusedDay] = React.useState(() => {
    const initialDay = day(controlledMonth ?? defaultMonth ?? first ?? today);
    if (!controlledMonth && !defaultMonth && min && +initialDay < +day(min)) return day(min);
    if (!controlledMonth && !defaultMonth && max && +initialDay > +day(max)) return day(max);
    return initialDay;
  });
  const [visibleMonth, setVisibleMonth] = React.useState(() => monthStart(focusedDay));
  const month = controlledMonth ? monthStart(controlledMonth) : visibleMonth;
  const monthCount = Number.isFinite(numberOfMonths) ? Math.max(1, Math.trunc(numberOfMonths)) : 1;
  const nextMonth = changeMonth(month, monthCount);
  const months = Array.from({ length: monthCount }, (_, index) => changeMonth(month, index));
  const activeDay = +focusedDay >= +month && +focusedDay < +nextMonth ? focusedDay : month;
  const calendar = React.useRef<HTMLDivElement>(null);
  const focusAfterChange = React.useRef(false);
  const titleId = React.useId();
  const context = React.useContext(FieldContext);
  const { "aria-label": ariaLabel, "aria-labelledby": labelledBy, "aria-describedby": describedBy,
    "aria-invalid": invalid, ...field } = useFieldProps(domProps);
  const monthLabel = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" });
  const monthOptionLabel = new Intl.DateTimeFormat(locale, { month: "short" });
  const yearLabel = new Intl.NumberFormat(locale, { useGrouping: false });
  const firstYear = Math.min(month.getFullYear(), min?.getFullYear() ?? today.getFullYear() - 100);
  const lastYear = Math.max(month.getFullYear(), max?.getFullYear() ?? today.getFullYear() + 20);
  const fullLabel = new Intl.DateTimeFormat(locale, { dateStyle: "full" });
  const dayLabel = new Intl.DateTimeFormat(locale, { day: "numeric" });
  const shortWeekday = new Intl.DateTimeFormat(locale, { weekday: "short" });
  const longWeekday = new Intl.DateTimeFormat(locale, { weekday: "long" });
  const minimum = min ? +day(min) : -Infinity;
  const maximum = max ? +day(max) : Infinity;

  const monthOptions = Array.from({ length: 12 }, (_, index) => {
    const option = changeMonth(month, index - month.getMonth());
    return {
      value: String(index),
      label: monthOptionLabel.format(option),
      disabled: +option > maximum || +day(changeMonth(option, 1), -1) < minimum,
    };
  });
  const yearOptions = Array.from({ length: lastYear - firstYear + 1 }, (_, index) => {
    const year = firstYear + index;
    return {
      value: String(year),
      label: yearLabel.format(year),
      disabled: (min != null && year < min.getFullYear()) || (max != null && year > max.getFullYear()),
    };
  });

  const selectedRange = choice && "from" in choice ? choice : undefined;
  const rangeStart = selectedRange ? +day(selectedRange.from) : Infinity;
  const rangeEnd = selectedRange ? +day(selectedRange.to ?? selectedRange.from) : -Infinity;
  const selectedDates = new Set(
    (choice instanceof Date ? [choice] : Array.isArray(choice) ? choice : []).map((date) => +day(date)),
  );

  function isSelected(date: Date) {
    const value = +date;
    return selectedDates.has(value) || (value >= rangeStart && value <= rangeEnd);
  }

  function showMonth(target: Date) {
    const firstMonth = monthStart(target);
    if (+firstMonth === +month) return;
    if (controlledMonth === undefined) setVisibleMonth(firstMonth);
    onMonthChange?.(firstMonth);
  }

  function navigateToMonth(target: Date) {
    const next = changeMonth(activeDay, monthOffset(activeDay, target));
    if (+next < minimum && min) setFocusedDay(day(min));
    else if (+next > maximum && max) setFocusedDay(day(max));
    else setFocusedDay(next);
    showMonth(target);
  }

  function moveFocus(date: Date) {
    setFocusedDay(date);
    if (+date < +month) showMonth(date);
    else if (+date >= +nextMonth) showMonth(changeMonth(date, 1 - monthCount));
  }

  function isUnavailable(date: Date) {
    return !!(disabled || +date < minimum || +date > maximum || isDateDisabled?.(date));
  }

  function rangeEndAllowed(date: Date) {
    if (props.mode !== "range" || !selectedRange || selectedRange.to) return true;
    const nights = Math.abs(calendarDayNumber(date) - calendarDayNumber(selectedRange.from));
    return nights >= (props.minNights ?? 0) && nights <= (props.maxNights ?? Infinity);
  }

  function selectYear(value: string | null) {
    if (value == null) return;
    const target = changeMonth(month, (Number(value) - month.getFullYear()) * 12);
    if (+target < minimum && min) navigateToMonth(monthStart(min));
    else if (+target > maximum && max) navigateToMonth(monthStart(max));
    else navigateToMonth(target);
  }

  React.useLayoutEffect(() => {
    if (focusAfterChange.current) {
      focusAfterChange.current = false;
      calendar.current?.querySelector<HTMLButtonElement>('button[tabindex="0"]')?.focus();
    }
  }, [focusedDay, controlledMonth, visibleMonth]);

  function pick(date: Date) {
    if (isUnavailable(date) || !rangeEndAllowed(date)) return;
    if (props.mode === "multiple") {
      const values = props.selected === undefined ? multiple ?? [] : props.selected ?? [];
      const selected = values.some((value) => sameDay(value, date));
      if (selected ? values.length <= (props.minSelected ?? 0) : values.length >= (props.maxSelected ?? Infinity)) return;
      const next = selected
        ? values.filter((value) => !sameDay(value, date))
        : [...values, date];
      if (props.selected === undefined) setMultiple(next);
      props.onChange?.(next);
    } else if (props.mode === "range") {
      const value = props.selected === undefined ? range : props.selected;
      const next = value?.from && !value.to
        ? +date < +day(value.from) ? { from: date, to: value.from } : { from: value.from, to: date }
        : { from: date };
      if (props.excludeDisabled && next.to) {
        const end = day(next.to);
        for (let current = day(next.from); +current <= +end; current = day(current, 1)) {
          if (isUnavailable(current)) return;
        }
      }
      if (props.selected === undefined) setRange(next);
      props.onChange?.(next);
    } else {
      if (props.selected === undefined) setSingle(date);
      props.onChange?.(date);
    }
    if (+date !== +focusedDay) focusAfterChange.current = true;
    moveFocus(date);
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
    moveFocus(next);
  }

  return (
    <div ref={ref} className={cn(datePickerVariants({ tone }), monthCount === 1 && "w-60 p-2", className)} {...field}>
      <div className="mb-2 flex items-center justify-between gap-2 border-b border-sato-hairline pb-2">
        <Button variant="ghost" size="icon" disabled={disabled || +day(month, -1) < minimum}
          aria-label={labels?.previousMonth ?? "Previous month"} onClick={() => navigateToMonth(changeMonth(month, -1))}>
          <RiArrowLeftSLine aria-hidden="true" />
        </Button>
        <span id={titleId} aria-live="polite" className="sr-only">{monthLabel.format(month)}</span>
        {monthCount > 1 && ariaLabel && <span id={`${titleId}-label`} className="sr-only">{ariaLabel}</span>}
        <FieldContext.Provider value={null}>
          <div className="flex min-w-0 items-center justify-center gap-2">
            <Select
              aria-label={labels?.month ?? "Month"}
              className={captionSelectClassName}
              disabled={disabled}
              options={monthOptions}
              value={String(month.getMonth())}
              onValueChange={(value) => {
                if (value != null) navigateToMonth(changeMonth(month, Number(value) - month.getMonth()));
              }}
            />
            <Select
              aria-label={labels?.year ?? "Year"}
              className={captionSelectClassName}
              disabled={disabled}
              options={yearOptions}
              value={String(month.getFullYear())}
              onValueChange={selectYear}
            />
          </div>
        </FieldContext.Provider>
        <Button variant="ghost" size="icon" disabled={disabled || +changeMonth(month, 1) > maximum}
          aria-label={labels?.nextMonth ?? "Next month"} onClick={() => navigateToMonth(changeMonth(month, 1))}>
          <RiArrowRightSLine aria-hidden="true" />
        </Button>
      </div>
      <div ref={calendar} className="flex gap-4 overflow-x-auto">
        {months.map((visible, index) => {
          const start = day(visible, -((visible.getDay() - weekStartsOn + 7) % 7));
          const headingId = `${titleId}-${index}`;
          return (
            <div key={+visible} className={cn("flex-1", monthCount === 1 ? "min-w-0" : "min-w-56")}>
              {monthCount > 1 && (
                <div id={headingId} className="mb-1 px-0.5 text-xs font-medium text-sato-ink-subtle">
                  {monthLabel.format(visible)}
                </div>
              )}
              <table role="grid" className="w-full table-fixed border-collapse" aria-label={monthCount === 1 ? ariaLabel : undefined}
                aria-labelledby={monthCount > 1
                  ? [labelledBy ?? (ariaLabel ? `${titleId}-label` : context?.labelId), headingId].filter(Boolean).join(" ")
                  : labelledBy ?? (ariaLabel ? undefined : context?.labelId ?? titleId)}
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
                        const outsideMonth = date.getMonth() !== visible.getMonth();
                        if (monthCount > 1 && outsideMonth) return <td key={column} className="p-0.5" />;
                        const selectedDay = isSelected(date);
                        const startsBand = column === 0 || (monthCount > 1 && date.getDate() === 1) || !isSelected(day(date, -1));
                        const endsBand = column === 6 || (monthCount > 1 && day(date, 1).getDate() === 1) || !isSelected(day(date, 1));
                        const selectionLimit = props.mode === "multiple" && (selectedDay
                          ? selectedDates.size <= (props.minSelected ?? 0)
                          : selectedDates.size >= (props.maxSelected ?? Infinity));
                        const unavailable = isUnavailable(date) || !rangeEndAllowed(date) || selectionLimit;
                        const marker = dayMarker?.(date);
                        return (
                          <td key={column} role="gridcell" aria-selected={selectedDay} className="relative p-0.5">
                            {selectedDay && <span aria-hidden="true" className={cn(
                              "pointer-events-none absolute inset-x-0 inset-y-0.5 bg-sato-accent-tint",
                              startsBand && "rounded-s-sato-control",
                              endsBand && "rounded-e-sato-control",
                            )} />}
                            <Button variant="ghost" size="icon"
                              className={cn(
                                "size-7 w-full text-xs tabular-nums",
                                selectedDay && "text-sato-ink-strong hover:bg-transparent focus-visible:z-10 focus-visible:ring-inset",
                                outsideMonth && !selectedDay && "text-sato-ink-subtle",
                                unavailable && "opacity-50",
                              )}
                              aria-label={[fullLabel.format(date), marker?.label].filter(Boolean).join(", ")} aria-current={sameDay(today, date) ? "date" : undefined}
                              aria-disabled={unavailable || undefined} disabled={disabled}
                              tabIndex={sameDay(activeDay, date) ? 0 : -1}
                              onKeyDown={(event) => onDayKey(event, date)} onClick={() => pick(date)}>
                              {dayLabel.format(date)}
                            </Button>
                            {marker && <span aria-hidden="true" className={cn(
                              "pointer-events-none absolute inset-x-0 bottom-1 flex justify-center",
                              (outsideMonth || unavailable) && "opacity-60",
                            )}>{marker.content}</span>}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })}
      </div>
      {footer != null && <div className="mt-2 border-t border-sato-hairline pt-2 text-xs text-sato-ink-subtle">{footer}</div>}
    </div>
  );
});
