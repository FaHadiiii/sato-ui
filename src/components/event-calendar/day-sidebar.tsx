import * as React from "react";
import { cn } from "../../lib/cn";
import { monthStart } from "../../lib/date";
import { FieldContext } from "../../lib/field-context";
import { DatePicker, type DatePickerProps } from "../date-picker";
import type { CalendarContext } from "./event-item";
import type { CalendarEvent } from "./layout";

interface DaySidebarProps<E extends CalendarEvent> {
  context: CalendarContext<E>;
  locale?: string;
  weekStartsOn?: DatePickerProps["weekStartsOn"];
  children?: React.ReactNode;
}

export function DaySidebar<E extends CalendarEvent>({ context, locale, weekStartsOn, children }: DaySidebarProps<E>) {
  const { date, labels, narrow, selectDate } = context;
  const selectedMonth = monthStart(date);
  // The picker can browse other months until another day is selected.
  const [browsed, setBrowsed] = React.useState({ month: selectedMonth, selected: +date });
  if (browsed.selected !== +date) setBrowsed({ month: selectedMonth, selected: +date });
  if (narrow && children == null) return null;
  return (
    <div className={cn("shrink-0 border-sato-line", narrow ? "border-t" : "flex w-64 flex-col overflow-y-auto border-s")}>
      {!narrow && <FieldContext.Provider value={null}>
        <DatePicker aria-label={labels.day} className="w-full shrink-0 rounded-none border-0 p-3"
          selected={date} onChange={selectDate} locale={locale} weekStartsOn={weekStartsOn} labels={labels.datePicker}
          month={browsed.month}
          onMonthChange={(month) => setBrowsed({ month, selected: +date })} />
      </FieldContext.Provider>}
      {children != null && <div className={cn("p-3", !narrow && "border-t border-sato-hairline")}>{children}</div>}
    </div>
  );
}
