import * as React from "react";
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
  const { date, labels, selectDate } = context;
  const selectedMonth = monthStart(date);
  // The picker can browse other months until the selected month changes.
  const [browsed, setBrowsed] = React.useState({ month: selectedMonth, from: +selectedMonth });
  return (
    <div className="flex w-64 shrink-0 flex-col overflow-y-auto border-s border-sato-line">
      <FieldContext.Provider value={null}>
        <DatePicker aria-label={labels.day} className="w-full shrink-0 rounded-none border-0 p-3"
          selected={date} onChange={selectDate} locale={locale} weekStartsOn={weekStartsOn} labels={labels.datePicker}
          month={browsed.from === +selectedMonth ? browsed.month : selectedMonth}
          onMonthChange={(month) => setBrowsed({ month, from: +selectedMonth })} />
      </FieldContext.Provider>
      {children != null && <div className="border-t border-sato-hairline p-3">{children}</div>}
    </div>
  );
}
