import { useState } from "react";
import { Button, DatePicker, Popover, type DateRange } from "sato-ui";

export function DateRangePopover() {
  const [range, setRange] = useState<DateRange>();
  const [month, setMonth] = useState(() => new Date());
  const formatter = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });

  function selectLastWeek() {
    const to = new Date();
    const from = new Date(to);
    from.setDate(to.getDate() - 6);
    setRange({ from, to });
    setMonth(from);
  }

  const label = range?.to ? formatter.formatRange(range.from, range.to) : "Choose reporting dates";

  return (
    <Popover title="Reporting period" className="max-w-[min(calc(100vw_-_2rem),36rem)]"
      trigger={<Button variant="secondary">{label}</Button>}>
      <DatePicker
        className="mt-2"
        aria-label="Reporting dates"
        mode="range"
        numberOfMonths={2}
        month={month}
        onMonthChange={setMonth}
        selected={range}
        onChange={setRange}
        footer={<Button variant="ghost" size="sm" onClick={selectLastWeek}>Last 7 days</Button>}
      />
    </Popover>
  );
}
